import { z } from 'zod';
import { prisma } from '../lib/prisma.js';
import { conflict, forbidden, notFound } from '../lib/httpError.js';
import { getOwnedEvent, seatAvailability, toNumber } from '../services/events.service.js';

export const codeParam = z.object({ code: z.string().trim().toUpperCase().min(6).max(20) });

export async function myEvents(req, res) {
  const where = req.user.role === 'ADMIN' ? {} : { organizerId: req.user.id };
  const events = await prisma.event.findMany({ where, orderBy: { startsAt: 'asc' } });
  const result = await Promise.all(
    events.map(async (e) => {
      const revenue = await prisma.order.aggregate({ where: { eventId: e.id, status: 'PAID' }, _sum: { total: true } });
      return {
        id: e.id,
        title: e.title,
        slug: e.slug,
        status: e.status,
        startsAt: e.startsAt,
        venueName: e.venueName,
        venueTemplate: e.venueTemplate,
        availability: await seatAvailability(e.id),
        revenue: toNumber(revenue._sum.total) ?? 0,
      };
    })
  );
  res.json({ events: result });
}

export async function eventStats(req, res) {
  const { id } = req.valid.params;
  const event = await getOwnedEvent(id, req.user);

  const byZone = await prisma.$queryRaw`
    SELECT z.id, z.name, z.color, z.price::float AS price,
      COUNT(s.*)::int AS total,
      COUNT(s.*) FILTER (WHERE s.status = 'SOLD')::int AS sold,
      COUNT(s.*) FILTER (WHERE s.status = 'HELD' AND s."heldUntil" > now())::int AS held
    FROM "Zone" z JOIN "Seat" s ON s."zoneId" = z.id
    WHERE z."eventId" = ${id}
    GROUP BY z.id ORDER BY z.price DESC`;

  // Ventas por hora (para el gráfico de línea).
  const timeline = await prisma.$queryRaw`
    SELECT date_trunc('hour', o."paidAt") AS bucket,
      SUM((SELECT COUNT(*) FROM "Ticket" t WHERE t."orderId" = o.id))::int AS tickets,
      SUM(o.total)::float AS revenue
    FROM "Order" o
    WHERE o."eventId" = ${id} AND o.status = 'PAID'
    GROUP BY bucket ORDER BY bucket`;

  const revenue = await prisma.order.aggregate({ where: { eventId: id, status: 'PAID' }, _sum: { total: true }, _count: true });
  const checkedIn = await prisma.ticket.count({ where: { order: { eventId: id }, checkedInAt: { not: null } } });

  const recent = await prisma.order.findMany({
    where: { eventId: id, status: 'PAID' },
    orderBy: { paidAt: 'desc' },
    take: 8,
    include: { user: { select: { name: true } }, _count: { select: { tickets: true } } },
  });

  res.json({
    event: { id: event.id, title: event.title, slug: event.slug, status: event.status, startsAt: event.startsAt },
    availability: await seatAvailability(id),
    revenue: toNumber(revenue._sum.total) ?? 0,
    orders: revenue._count,
    checkedIn,
    byZone: byZone.map((z) => ({ ...z, revenue: z.sold * z.price })),
    timeline,
    recent: recent.map((o) => ({ id: o.id, buyer: o.user.name, tickets: o._count.tickets, total: toNumber(o.total), paidAt: o.paidAt })),
  });
}

// Validación en la puerta: el organizador escanea/escribe el código del QR.
export async function checkIn(req, res) {
  const { code } = req.valid.params;
  const ticket = await prisma.ticket.findUnique({
    where: { code },
    include: { seat: { include: { zone: true } }, order: { include: { event: true, user: { select: { name: true } } } } },
  });
  if (!ticket) throw notFound('Entrada no válida');
  const { event } = ticket.order;
  if (req.user.role !== 'ADMIN' && event.organizerId !== req.user.id) throw forbidden('Esta entrada es de otro organizador');

  const info = {
    code: ticket.code,
    event: event.title,
    holder: ticket.order.user.name,
    seat: `${ticket.seat.zone.name} · Fila ${ticket.seat.row} · Butaca ${ticket.seat.number}`,
  };

  // UPDATE condicional: aunque escaneen el mismo QR en dos puertas a la vez, solo una lo acepta.
  const { count } = await prisma.ticket.updateMany({ where: { id: ticket.id, checkedInAt: null }, data: { checkedInAt: new Date() } });
  if (count === 0) {
    const used = await prisma.ticket.findUnique({ where: { id: ticket.id }, select: { checkedInAt: true } });
    const err = conflict(`Entrada ya usada (${used.checkedInAt.toLocaleTimeString('es-PE', { timeZone: 'America/Lima' })})`);
    throw err;
  }
  res.json({ ok: true, ticket: info });
}
