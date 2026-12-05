import { z } from 'zod';
import { prisma } from '../lib/prisma.js';
import { conflict, forbidden, notFound } from '../lib/httpError.js';

export const codeParam = z.object({ code: z.string().trim().toUpperCase().min(6).max(20) });

// ¿De qué organizador puede validar entradas este usuario? (null = de cualquiera)
async function scopeOf(user) {
  if (user.role === 'ADMIN') return null;
  if (user.role === 'ORGANIZER') return user.id;
  const staff = await prisma.user.findUnique({ where: { id: user.id }, select: { organizerId: true } });
  if (!staff?.organizerId) throw forbidden('Tu cuenta no está asignada a ningún organizador');
  return staff.organizerId;
}

// Validación en la puerta: el personal escanea o escribe el código del QR.
// Solo devuelve lo necesario para dejar pasar a la persona: nada de precios ni ventas.
export async function checkIn(req, res) {
  const { code } = req.valid.params;
  const organizerId = await scopeOf(req.user);
  const ticket = await prisma.ticket.findUnique({
    where: { code },
    include: { seat: { include: { zone: true } }, order: { include: { event: true, user: { select: { name: true } } } } },
  });
  if (!ticket) throw notFound('Entrada no válida');
  const { event } = ticket.order;
  if (organizerId && event.organizerId !== organizerId) throw forbidden('Esta entrada es de otro organizador');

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
    throw conflict(`Entrada ya usada (${used.checkedInAt.toLocaleTimeString('es-PE', { timeZone: 'America/Lima' })})`);
  }
  res.json({ ok: true, ticket: info });
}
