import { Award, Crown, Sparkles, Star } from 'lucide-react';

// Niveles de "fan" según las entradas compradas. Solo es un detalle visual del perfil.
export const LEVELS = [
  { min: 0, name: 'Espectador nuevo', icon: Sparkles, tone: 'from-white/80 to-white/40' },
  { min: 1, name: 'Fan de butaca', icon: Star, tone: 'from-accent-strong to-accent' },
  { min: 3, name: 'Habitué de Platea', icon: Award, tone: 'from-accent to-primary' },
  { min: 6, name: 'Primera fila', icon: Crown, tone: 'from-primary to-[#a855f7]' },
];

export function levelFor(tickets) {
  let index = 0;
  LEVELS.forEach((level, i) => {
    if (tickets >= level.min) index = i;
  });
  const current = LEVELS[index];
  const next = LEVELS[index + 1] ?? null;
  const progress = next ? (tickets - current.min) / (next.min - current.min) : 1;
  return { ...current, index, next, progress, remaining: next ? next.min - tickets : 0 };
}

// Resume las órdenes pagadas de /api/me/tickets en datos para el perfil.
export function buildStats(orders) {
  const now = Date.now();
  const tickets = orders.flatMap((o) => o.tickets);
  const spent = orders.reduce((sum, o) => sum + (o.total ?? 0), 0);

  // Agrupa por evento: una persona puede comprar en varias órdenes para el mismo evento.
  const events = new Map();
  for (const o of orders) {
    const e = events.get(o.event.slug) ?? { ...o.event, tickets: [], spent: 0 };
    e.tickets.push(...o.tickets);
    e.spent += o.total ?? 0;
    events.set(o.event.slug, e);
  }

  const upcoming = [...events.values()]
    .filter((e) => new Date(e.startsAt).getTime() > now)
    .sort((a, b) => new Date(a.startsAt) - new Date(b.startsAt));

  const zones = {};
  for (const t of tickets) zones[t.seat.zone] = (zones[t.seat.zone] ?? 0) + 1;
  const favoriteZone = Object.entries(zones).sort((a, b) => b[1] - a[1])[0]?.[0] ?? null;

  return {
    totalTickets: tickets.length,
    eventsCount: events.size,
    spent,
    upcoming,
    nextEvent: upcoming[0] ?? null,
    attended: tickets.filter((t) => t.checkedInAt).length,
    favoriteZone,
  };
}

export const initials = (name = '') =>
  name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0].toUpperCase())
    .join('') || '?';

export const monthYear = (d) =>
  new Intl.DateTimeFormat('es-PE', { month: 'long', year: 'numeric', timeZone: 'America/Lima' }).format(new Date(d));
