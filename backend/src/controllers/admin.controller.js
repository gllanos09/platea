import bcrypt from 'bcryptjs';
import { z } from 'zod';
import { prisma } from '../lib/prisma.js';
import { badRequest, conflict } from '../lib/httpError.js';
import { toNumber } from '../services/events.service.js';

export const roleSchema = z
  .object({
    role: z.enum(['ADMIN', 'ORGANIZER', 'BUYER', 'STAFF']),
    organizerId: z.string().uuid().optional().nullable(),
  })
  .refine((d) => d.role !== 'STAFF' || d.organizerId, { message: 'Elige el organizador para el que trabaja', path: ['organizerId'] });

// El personal de puerta siempre pertenece a una cuenta de organizador.
async function assertOrganizer(organizerId) {
  const org = await prisma.user.findUnique({ where: { id: organizerId }, select: { role: true } });
  if (org?.role !== 'ORGANIZER') throw badRequest('El personal de puerta debe pertenecer a un organizador');
}

// Alta manual: el admin crea la cuenta con su rol, sin que la persona tenga que registrarse primero.
export const createUserSchema = z
  .object({
    name: z.string().trim().min(2, 'Nombre muy corto').max(80),
    email: z.string().trim().toLowerCase().email('Correo inválido'),
    password: z.string().min(8, 'Mínimo 8 caracteres').max(72),
    role: z.enum(['ADMIN', 'ORGANIZER', 'BUYER', 'STAFF']),
    organizerId: z.string().uuid().optional().nullable(),
  })
  .refine((d) => d.role !== 'STAFF' || d.organizerId, { message: 'Elige el organizador para el que trabaja', path: ['organizerId'] });

export async function createUser(req, res) {
  const { name, email, password, role, organizerId } = req.body;
  if (await prisma.user.findUnique({ where: { email } })) throw conflict('Ya existe una cuenta con ese correo');
  if (role === 'STAFF') await assertOrganizer(organizerId);
  const passwordHash = await bcrypt.hash(password, 10);
  const user = await prisma.user.create({
    data: { name, email, passwordHash, role, organizerId: role === 'STAFF' ? organizerId : null },
    select: { id: true, name: true, email: true, role: true, createdAt: true },
  });
  res.status(201).json({ user });
}

export async function listUsers(_req, res) {
  const users = await prisma.user.findMany({
    orderBy: { createdAt: 'desc' },
    select: {
      id: true,
      name: true,
      email: true,
      role: true,
      createdAt: true,
      organizer: { select: { name: true } },
      _count: { select: { events: true, orders: { where: { status: 'PAID' } } } },
    },
  });
  res.json({ users: users.map(({ _count, ...u }) => ({ ...u, events: _count.events, purchases: _count.orders })) });
}

export async function changeRole(req, res) {
  const { id } = req.valid.params;
  if (id === req.user.id) throw badRequest('No puedes cambiar tu propio rol');
  const { role, organizerId } = req.body;
  if (role === 'STAFF') {
    if (id === organizerId) throw badRequest('Una cuenta no puede ser personal de sí misma');
    await assertOrganizer(organizerId);
    const events = await prisma.event.count({ where: { organizerId: id } });
    if (events) throw badRequest('Esta cuenta tiene eventos propios: no puede pasar a personal de puerta');
  }
  // Solo el personal de puerta queda ligado a un organizador.
  const user = await prisma.user.update({
    where: { id },
    data: { role, organizerId: role === 'STAFF' ? organizerId : null },
    select: { id: true, role: true, organizer: { select: { name: true } } },
  });
  res.json({ user });
}

export async function globalStats(_req, res) {
  const [users, events, published, tickets, revenue] = await Promise.all([
    prisma.user.count(),
    prisma.event.count(),
    prisma.event.count({ where: { status: 'PUBLISHED' } }),
    prisma.ticket.count(),
    prisma.order.aggregate({ where: { status: 'PAID' }, _sum: { total: true } }),
  ]);
  res.json({ users, events, published, tickets, revenue: toNumber(revenue._sum.total) ?? 0 });
}
