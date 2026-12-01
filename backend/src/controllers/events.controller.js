import { z } from 'zod';
import { prisma } from '../lib/prisma.js';
import { notFound } from '../lib/httpError.js';
import { TEMPLATES } from '../lib/venueTemplates.js';
import {
  assertNoSales,
  createEvent,
  getOwnedEvent,
  seatAvailability,
  serializeZone,
  toNumber,
} from '../services/events.service.js';

const prices = z.record(z.string(), z.coerce.number().positive('El precio debe ser mayor a 0').max(10000));

export const createEventSchema = z.object({
  title: z.string().trim().min(3, 'Título muy corto').max(120),
  description: z.string().trim().min(10, 'Describe un poco más el evento').max(4000),
  venueName: z.string().trim().min(2).max(120),
  venueTemplate: z.enum(['THEATER', 'AUDITORIUM']),
  startsAt: z.coerce.date().refine((d) => d > new Date(), 'La fecha debe ser futura'),
  imageUrl: z.string().url('URL inválida').optional().or(z.literal('')),
  prices,
});

export const updateEventSchema = createEventSchema.omit({ venueTemplate: true }).partial();

export const idParam = z.object({ id: z.string().uuid('ID inválido') });

// ---- Público ----

export function listTemplates(_req, res) {
  res.json({
    templates: Object.entries(TEMPLATES).map(([key, t]) => ({
      key,
      label: t.label,
      zones: t.zones,
      seatCount: t.build().length,
    })),
  });
}

export async function listPublished(_req, res) {
  const events = await prisma.event.findMany({
    where: { status: 'PUBLISHED', startsAt: { gte: new Date(Date.now() - 6 * 3600 * 1000) } },
    orderBy: { startsAt: 'asc' },
    include: { zones: true },
  });
  const result = await Promise.all(
    events.map(async (e) => ({
      id: e.id,
      title: e.title,
      slug: e.slug,
      imageUrl: e.imageUrl,
      venueName: e.venueName,
      startsAt: e.startsAt,
      minPrice: Math.min(...e.zones.map((z) => toNumber(z.price))),
      availability: await seatAvailability(e.id),
    }))
  );
  res.json({ events: result });
}

export async function getBySlug(req, res) {
  const event = await prisma.event.findUnique({
    where: { slug: req.params.slug },
    include: { zones: { orderBy: { price: 'desc' } }, organizer: { select: { name: true } } },
  });
  const canSeeDraft = req.user && (req.user.role === 'ADMIN' || req.user.id === event?.organizerId);
  if (!event || (event.status !== 'PUBLISHED' && !canSeeDraft)) throw notFound('Evento no encontrado');

  res.json({
    event: {
      id: event.id,
      title: event.title,
      slug: event.slug,
      description: event.description,
      imageUrl: event.imageUrl,
      venueName: event.venueName,
      venueTemplate: event.venueTemplate,
      startsAt: event.startsAt,
      status: event.status,
      organizer: event.organizer.name,
      zones: event.zones.map(serializeZone),
      availability: await seatAvailability(event.id),
    },
  });
}

// Mapa de butacas. Se consulta cada 2 s desde el frontend, por eso la respuesta es compacta.
export async function getSeats(req, res) {
  const { id } = req.valid.params;
  const userId = req.user?.id ?? '';
  const seats = await prisma.$queryRaw`
    SELECT id, "row", number, x, y, z, "zoneId",
      CASE
        WHEN status = 'HELD' AND "heldUntil" < now() THEN 'AVAILABLE'
        ELSE status::text
      END AS status,
      COALESCE(status = 'HELD' AND "heldUntil" > now() AND "heldById" = ${userId}, false) AS mine,
      CASE WHEN status = 'HELD' AND "heldById" = ${userId} THEN "heldUntil" END AS "heldUntil"
    FROM "Seat" WHERE "eventId" = ${id}
    ORDER BY "row", number`;
  if (!seats.length) throw notFound('Evento no encontrado');
  res.set('Cache-Control', 'no-store').json({ seats });
}

// ---- Organizador ----

export async function create(req, res) {
  const event = await createEvent(req.user.id, req.body);
  res.status(201).json({ event: { id: event.id, slug: event.slug, seatCount: event.seatCount } });
}

export async function update(req, res) {
  const { id } = req.valid.params;
  const event = await getOwnedEvent(id, req.user);
  const { prices: newPrices, ...fields } = req.body;
  if (fields.imageUrl === '') fields.imageUrl = null;

  await prisma.$transaction(async (tx) => {
    if (Object.keys(fields).length) await tx.event.update({ where: { id }, data: fields });
    if (newPrices) {
      await assertNoSales(id);
      for (const zone of event.zones) {
        if (newPrices[zone.key] != null) await tx.zone.update({ where: { id: zone.id }, data: { price: newPrices[zone.key] } });
      }
    }
  });
  res.json({ ok: true });
}

export async function publish(req, res) {
  const { id } = req.valid.params;
  await getOwnedEvent(id, req.user);
  const event = await prisma.event.update({ where: { id }, data: { status: 'PUBLISHED' } });
  res.json({ event: { id: event.id, slug: event.slug, status: event.status } });
}

export async function unpublish(req, res) {
  const { id } = req.valid.params;
  await getOwnedEvent(id, req.user);
  await assertNoSales(id);
  await prisma.event.update({ where: { id }, data: { status: 'DRAFT' } });
  res.json({ ok: true });
}

export async function remove(req, res) {
  const { id } = req.valid.params;
  await getOwnedEvent(id, req.user);
  await assertNoSales(id);
  await prisma.event.delete({ where: { id } });
  res.status(204).end();
}
