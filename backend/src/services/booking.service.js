import crypto from 'node:crypto';
import { Prisma } from '@prisma/client';
import { prisma } from '../lib/prisma.js';
import { HttpError, badRequest, conflict, forbidden, notFound } from '../lib/httpError.js';

export const HOLD_MINUTES = 5;
export const MAX_SEATS_PER_USER = 6;

/**
 * Reserva butacas por 5 minutos.
 *
 * Clave de la concurrencia: un único UPDATE con la condición "está libre" en el WHERE.
 * PostgreSQL bloquea cada fila al actualizarla; si dos personas piden la misma butaca a la vez,
 * la segunda espera, vuelve a evaluar el WHERE (ya no está libre) y no la actualiza.
 * Si no se pudieron tomar TODAS las butacas pedidas, se revierte la transacción completa → 409.
 */
export async function holdSeats(userId, eventId, seatIds) {
  const event = await prisma.event.findUnique({ where: { id: eventId }, select: { status: true, startsAt: true } });
  if (!event || event.status !== 'PUBLISHED') throw notFound('Evento no disponible');
  if (event.startsAt < new Date()) throw badRequest('El evento ya pasó');

  return prisma.$transaction(async (tx) => {
    const [{ count: alreadyHeld }] = await tx.$queryRaw`
      SELECT COUNT(*)::int AS count FROM "Seat"
      WHERE "eventId" = ${eventId} AND "heldById" = ${userId} AND status = 'HELD' AND "heldUntil" > now()
        AND id <> ALL(${seatIds}::text[])`;
    if (alreadyHeld + seatIds.length > MAX_SEATS_PER_USER) {
      throw badRequest(`Máximo ${MAX_SEATS_PER_USER} butacas por persona`);
    }

    const taken = await tx.$queryRaw`
      UPDATE "Seat"
      SET status = 'HELD', "heldById" = ${userId}, "heldUntil" = now() + make_interval(mins => ${HOLD_MINUTES}::int)
      WHERE "eventId" = ${eventId}
        AND id = ANY(${seatIds}::text[])
        AND (
          status = 'AVAILABLE'
          OR (status = 'HELD' AND ("heldUntil" < now() OR "heldById" = ${userId}))
        )
      RETURNING id, "heldUntil"`;

    if (taken.length < seatIds.length) {
      const got = new Set(taken.map((t) => t.id));
      const lost = seatIds.filter((id) => !got.has(id));
      const err = conflict(lost.length === 1 ? 'Esa butaca acaba de ser tomada por otra persona' : 'Algunas butacas ya fueron tomadas');
      err.seatIds = lost;
      throw err; // revierte también las que sí se habían tomado
    }

    return { seatIds, heldUntil: taken[0].heldUntil };
  });
}

export async function releaseSeats(userId, eventId, seatIds) {
  const where = { eventId, heldById: userId, status: 'HELD', ...(seatIds?.length ? { id: { in: seatIds } } : {}) };
  const { count } = await prisma.seat.updateMany({ where, data: { status: 'AVAILABLE', heldById: null, heldUntil: null } });
  return count;
}

// Crea una orden PENDING con las butacas que el usuario tiene reservadas en el evento.
export async function createOrder(userId, eventId) {
  const seats = await prisma.seat.findMany({
    where: { eventId, heldById: userId, status: 'HELD', heldUntil: { gt: new Date() } },
    include: { zone: true },
    orderBy: [{ row: 'asc' }, { number: 'asc' }],
  });
  if (!seats.length) throw badRequest('No tienes butacas reservadas (o tu reserva venció)');

  const total = seats.reduce((sum, s) => sum.plus(s.zone.price), new Prisma.Decimal(0));
  const expiresAt = new Date(Math.min(...seats.map((s) => s.heldUntil.getTime())));

  return prisma.$transaction(async (tx) => {
    // Una sola orden pendiente por usuario y evento.
    await tx.order.updateMany({ where: { userId, eventId, status: 'PENDING' }, data: { status: 'EXPIRED' } });
    return tx.order.create({
      data: {
        userId,
        eventId,
        total,
        expiresAt,
        items: { create: seats.map((s) => ({ seatId: s.id, price: s.zone.price })) },
      },
    });
  });
}

// --- Pago simulado ---
function luhnValid(number) {
  let sum = 0;
  for (let i = 0; i < number.length; i++) {
    let d = Number(number[number.length - 1 - i]);
    if (i % 2 === 1) {
      d *= 2;
      if (d > 9) d -= 9;
    }
    sum += d;
  }
  return sum % 10 === 0;
}

export const DECLINED_CARD = '4000000000000002';

function chargeCard(cardNumber) {
  if (!luhnValid(cardNumber)) throw badRequest('Número de tarjeta inválido');
  if (cardNumber === DECLINED_CARD) throw new HttpError(402, 'Pago rechazado por el banco (tarjeta de prueba)');
  return { last4: cardNumber.slice(-4) };
}

function ticketCode() {
  // 10 caracteres sin ambigüedades (sin 0/O, 1/I), fácil de leer en la puerta.
  const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  const bytes = crypto.randomBytes(10);
  return 'PLT-' + Array.from(bytes, (b) => alphabet[b % alphabet.length]).join('');
}

/**
 * Paga una orden. Todo ocurre en una transacción ACID:
 * butacas HELD → SOLD, creación de tickets y orden → PAID. Si algo falla, nada cambia.
 */
export async function payOrder(userId, orderId, cardNumber) {
  const order = await prisma.order.findUnique({ where: { id: orderId }, include: { items: true } });
  if (!order) throw notFound('Orden no encontrada');
  if (order.userId !== userId) throw forbidden();
  if (order.status === 'PAID') throw conflict('Esta orden ya fue pagada');
  if (order.status === 'EXPIRED' || order.expiresAt < new Date()) {
    await prisma.order.update({ where: { id: orderId }, data: { status: 'EXPIRED' } });
    throw new HttpError(410, 'Tu reserva venció. Vuelve a elegir tus butacas.');
  }

  const { last4 } = chargeCard(cardNumber);
  const seatIds = order.items.map((i) => i.seatId);

  return prisma.$transaction(async (tx) => {
    const sold = await tx.$queryRaw`
      UPDATE "Seat" SET status = 'SOLD', "heldById" = NULL, "heldUntil" = NULL
      WHERE id = ANY(${seatIds}::text[]) AND status = 'HELD' AND "heldById" = ${userId} AND "heldUntil" > now()
      RETURNING id`;
    if (sold.length !== seatIds.length) throw new HttpError(410, 'Tu reserva venció. Vuelve a elegir tus butacas.');

    await tx.ticket.createMany({ data: seatIds.map((seatId) => ({ orderId, seatId, code: ticketCode() })) });

    const paid = await tx.order.update({
      where: { id: orderId },
      data: { status: 'PAID', paidAt: new Date(), cardLast4: last4 },
    });
    const tickets = await tx.ticket.findMany({ where: { orderId }, include: { seat: { include: { zone: true } } } });
    return { order: paid, tickets };
  });
}

// Libera reservas vencidas y marca órdenes pendientes vencidas. Se ejecuta cada 30 s.
export async function expireStale() {
  const seats = await prisma.seat.updateMany({
    where: { status: 'HELD', heldUntil: { lt: new Date() } },
    data: { status: 'AVAILABLE', heldById: null, heldUntil: null },
  });
  const orders = await prisma.order.updateMany({
    where: { status: 'PENDING', expiresAt: { lt: new Date() } },
    data: { status: 'EXPIRED' },
  });
  return { seats: seats.count, orders: orders.count };
}
