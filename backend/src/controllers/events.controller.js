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

export const CATEGORIES = ['CONCIERTO', 'TEATRO', 'STANDUP', 'DANZA', 'CONFERENCIA', 'INFANTIL', 'DEPORTE'];

export const createEventSchema = z.object({
  title: z.string().trim().min(3, 'Título muy corto').max(120),
  description: z.string().trim().min(10, 'Describe un poco más el evento').max(4000),
  venueId: z.string().uuid('Elige un recinto'),
  category: z.enum(CATEGORIES),
  startsAt: z.coerce.date().refine((d) => d > new Date(), 'La fecha debe ser futura'),
  imageUrl: z.string().url('URL inválida').optional().or(z.literal('')),
  videoUrl: z.string().url('URL inválida').optional().or(z.literal('')),
  durationMin: z.coerce.number().int().min(10).max(600).optional(),
  minAge: z.coerce.number().int().min(0).max(21).optional(),
  prices,
});

export const updateEventSchema = createEventSchema.omit({ venueId: true }).partial();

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

export async function listVenues(_req, res) {
  const venues = await prisma.venue.findMany({ orderBy: { name: 'asc' } });
  res.json({
    venues: venues.map((v) => ({ ...v, templateLabel: TEMPLATES[v.template].label, seatCount: TEMPLATES[v.template].build().length })),
  });
}

export async function listPublished(_req, res) {
  const events = await prisma.event.findMany({
    where: { status: 'PUBLISHED', startsAt: { gte: new Date(Date.now() - 6 * 3600 * 1000) } },
    orderBy: { startsAt: 'asc' },
    include: { zones: true, venue: { select: { district: true } } },
  });
  const result = await Promise.all(
    events.map(async (e) => ({
      id: e.id,
      title: e.title,
      slug: e.slug,
      imageUrl: e.imageUrl,
      videoUrl: e.videoUrl,
      category: e.category,
      venueName: e.venueName,
      district: e.venue?.district ?? null,
      startsAt: e.startsAt,
      minPrice: Math.min(...e.zones.map((z) => toNumber(z.price))),
      availability: await seatAvailability(e.id),
    }))
  );
  res.json({ events: result });
}

async function zonesWithAvailability(event) {
  const rows = await prisma.$queryRaw`
    SELECT "zoneId",
      COUNT(*)::int AS total,
      COUNT(*) FILTER (WHERE status = 'AVAILABLE' OR (status = 'HELD' AND "heldUntil" < now()))::int AS available
    FROM "Seat" WHERE "eventId" = ${event.id} GROUP BY "zoneId"`;
  const byZone = Object.fromEntries(rows.map((r) => [r.zoneId, r]));
  return event.zones.map((z) => ({ ...serializeZone(z), total: byZone[z.id]?.total ?? 0, available: byZone[z.id]?.available ?? 0 }));
}

export async function getBySlug(req, res) {
  const event = await prisma.event.findUnique({
    where: { slug: req.params.slug },
    include: { zones: { orderBy: { price: 'desc' } }, organizer: { select: { name: true } }, venue: true },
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
      videoUrl: event.videoUrl,
      category: event.category,
      durationMin: event.durationMin,
      minAge: event.minAge,
      venueName: event.venueName,
      venueTemplate: event.venueTemplate,
      venue: event.venue && {
        name: event.venue.name,
        district: event.venue.district,
        address: event.venue.address,
        description: event.venue.description,
      },
      startsAt: event.startsAt,
      status: event.status,
      organizer: event.organizer.name,
      zones: await zonesWithAvailability(event),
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
  if (fields.videoUrl === '') fields.videoUrl = null;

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
