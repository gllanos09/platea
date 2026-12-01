import { z } from 'zod';
import { prisma } from '../lib/prisma.js';
import { MAX_SEATS_PER_USER, createOrder, holdSeats, payOrder, releaseSeats } from '../services/booking.service.js';
import { toNumber } from '../services/events.service.js';

export const holdSchema = z.object({
  seatIds: z.array(z.string().uuid()).min(1, 'Elige al menos una butaca').max(MAX_SEATS_PER_USER),
});
export const releaseSchema = z.object({ seatIds: z.array(z.string().uuid()).optional() });
export const createOrderSchema = z.object({ eventId: z.string().uuid() });
export const paySchema = z.object({
  cardNumber: z
    .string()
    .transform((s) => s.replace(/[\s-]/g, ''))
    .pipe(z.string().regex(/^\d{16}$/, 'La tarjeta debe tener 16 dígitos')),
  cardName: z.string().trim().min(3, 'Nombre del titular requerido'),
  expiry: z.string().regex(/^(0[1-9]|1[0-2])\/\d{2}$/, 'Formato MM/AA'),
  cvc: z.string().regex(/^\d{3,4}$/, 'CVC inválido'),
});

const serializeTicket = (t) => ({
  id: t.id,
  code: t.code,
  checkedInAt: t.checkedInAt,
  seat: { row: t.seat.row, number: t.seat.number, zone: t.seat.zone.name, color: t.seat.zone.color },
});

export async function hold(req, res) {
  const result = await holdSeats(req.user.id, req.valid.params.id, req.body.seatIds);
  res.status(201).json(result);
}

export async function release(req, res) {
  const released = await releaseSeats(req.user.id, req.valid.params.id, req.body?.seatIds);
  res.json({ released });
}

export async function createOrderCtrl(req, res) {
  const order = await createOrder(req.user.id, req.body.eventId);
  res.status(201).json({ order: { id: order.id, total: toNumber(order.total), expiresAt: order.expiresAt } });
}

export async function getOrder(req, res) {
  const order = await prisma.order.findFirst({
    where: { id: req.valid.params.id, userId: req.user.id },
    include: { event: { select: { title: true, slug: true, venueName: true, startsAt: true, imageUrl: true } } },
  });
  if (!order) return res.status(404).json({ error: 'Orden no encontrada' });
  const items = await prisma.orderItem.findMany({ where: { orderId: order.id } });
  const seats = await prisma.seat.findMany({
    where: { id: { in: items.map((i) => i.seatId) } },
    include: { zone: true },
    orderBy: [{ row: 'asc' }, { number: 'asc' }],
  });
  res.json({
    order: {
      id: order.id,
      status: order.status,
      total: toNumber(order.total),
      expiresAt: order.expiresAt,
      event: order.event,
      seats: seats.map((s) => ({ row: s.row, number: s.number, zone: s.zone.name, color: s.zone.color, price: toNumber(s.zone.price) })),
    },
  });
}

export async function pay(req, res) {
  const { order, tickets } = await payOrder(req.user.id, req.valid.params.id, req.body.cardNumber);
  res.json({
    order: { id: order.id, status: order.status, total: toNumber(order.total), paidAt: order.paidAt, cardLast4: order.cardLast4 },
    tickets: tickets.map(serializeTicket),
  });
}

export async function myTickets(req, res) {
  const orders = await prisma.order.findMany({
    where: { userId: req.user.id, status: 'PAID' },
    orderBy: { paidAt: 'desc' },
    include: {
      event: { select: { title: true, slug: true, venueName: true, startsAt: true, imageUrl: true } },
      tickets: { include: { seat: { include: { zone: true } } } },
    },
  });
  res.json({
    orders: orders.map((o) => ({
      id: o.id,
      total: toNumber(o.total),
      paidAt: o.paidAt,
      event: o.event,
      tickets: o.tickets.sort((a, b) => a.seat.row.localeCompare(b.seat.row) || a.seat.number - b.seat.number).map(serializeTicket),
    })),
  });
}
