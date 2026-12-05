import crypto from 'node:crypto';
import { prisma } from '../lib/prisma.js';
import { badRequest, conflict, forbidden, notFound } from '../lib/httpError.js';
import { getTemplate, zonesFor } from '../lib/venueTemplates.js';

export function slugify(text) {
  const base = text
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 60);
  return `${base || 'evento'}-${crypto.randomBytes(3).toString('hex')}`;
}

export const toNumber = (d) => (d == null ? null : Number(d));

export function serializeZone(z) {
  return { id: z.id, key: z.key, name: z.name, price: toNumber(z.price), color: z.color };
}

// Crea el evento, sus zonas y todas sus butacas (generadas desde la plantilla) en una sola transacción.
export async function createEvent(organizerId, data) {
  const venue = await prisma.venue.findUnique({ where: { id: data.venueId } });
  if (!venue) throw badRequest('Recinto no encontrado');
  const template = getTemplate(venue.template);
  const zones = zonesFor(template, data.category);
  const missing = zones.filter((z) => !(z.key in data.prices));
  if (missing.length) throw badRequest(`Falta precio para: ${missing.map((z) => z.name).join(', ')}`);

  return prisma.$transaction(
    async (tx) => {
      const event = await tx.event.create({
        data: {
          organizerId,
          title: data.title,
          slug: slugify(data.title),
          description: data.description,
          imageUrl: data.imageUrl || null,
          videoUrl: data.videoUrl || null,
          category: data.category,
          durationMin: data.durationMin ?? null,
          minAge: data.minAge ?? null,
          venueId: venue.id,
          venueName: venue.name,
          venueTemplate: venue.template,
          startsAt: data.startsAt,
          zones: {
            create: zones.map((z) => ({ key: z.key, name: z.name, color: z.color, price: data.prices[z.key] })),
          },
        },
        include: { zones: true },
      });

      const zoneIdByKey = Object.fromEntries(event.zones.map((z) => [z.key, z.id]));
      const seats = template.build({ category: data.category }).map(({ zoneKey, ...s }) => ({ ...s, eventId: event.id, zoneId: zoneIdByKey[zoneKey] }));
      await tx.seat.createMany({ data: seats });

      return { ...event, seatCount: seats.length };
    },
    { timeout: 20000 }
  );
}

// Verifica que el evento exista y que el usuario sea su organizador (o admin).
export async function getOwnedEvent(eventId, user) {
  const event = await prisma.event.findUnique({ where: { id: eventId }, include: { zones: true } });
  if (!event) throw notFound('Evento no encontrado');
  if (user.role !== 'ADMIN' && event.organizerId !== user.id) throw forbidden('Este evento no es tuyo');
  return event;
}

export async function assertNoSales(eventId) {
  const sold = await prisma.seat.count({ where: { eventId, status: 'SOLD' } });
  if (sold > 0) throw conflict('El evento ya tiene entradas vendidas');
}

// Conteo de butacas por estado, considerando reservas vencidas como libres.
export async function seatAvailability(eventId) {
  const rows = await prisma.$queryRaw`
    SELECT
      COUNT(*) FILTER (WHERE status = 'SOLD')::int AS sold,
      COUNT(*) FILTER (WHERE status = 'HELD' AND "heldUntil" > now())::int AS held,
      COUNT(*)::int AS total
    FROM "Seat" WHERE "eventId" = ${eventId}`;
  const { sold, held, total } = rows[0];
  return { total, sold, held, available: total - sold - held };
}
