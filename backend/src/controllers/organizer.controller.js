import bcrypt from 'bcryptjs';
import { z } from 'zod';
import { prisma } from '../lib/prisma.js';
import { conflict, notFound } from '../lib/httpError.js';
import { getOwnedEvent, seatAvailability, toNumber } from '../services/events.service.js';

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

// ---- Personal de puerta ----
// El organizador crea cuentas que SOLO pueden validar entradas de sus eventos.

export const staffSchema = z.object({
  name: z.string().trim().min(2, 'Nombre muy corto').max(80),
  email: z.string().trim().toLowerCase().email('Correo inválido'),
  password: z.string().min(8, 'Mínimo 8 caracteres').max(72),
});

const publicStaff = ({ id, name, email, createdAt }) => ({ id, name, email, createdAt });

export async function listStaff(req, res) {
  const staff = await prisma.user.findMany({ where: { role: 'STAFF', organizerId: req.user.id }, orderBy: { createdAt: 'asc' } });
  res.json({ staff: staff.map(publicStaff) });
}

export async function createStaff(req, res) {
  const { name, email, password } = req.body;
  if (await prisma.user.findUnique({ where: { email } })) throw conflict('Ya existe una cuenta con ese correo');
  const passwordHash = await bcrypt.hash(password, 10);
  const user = await prisma.user.create({ data: { name, email, passwordHash, role: 'STAFF', organizerId: req.user.id } });
  res.status(201).json({ staff: publicStaff(user) });
}

export async function deleteStaff(req, res) {
  const { count } = await prisma.user.deleteMany({ where: { id: req.valid.params.id, role: 'STAFF', organizerId: req.user.id } });
  if (!count) throw notFound('Personal no encontrado');
  res.status(204).end();
}
