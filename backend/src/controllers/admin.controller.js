import { z } from 'zod';
import { prisma } from '../lib/prisma.js';
import { badRequest } from '../lib/httpError.js';
import { toNumber } from '../services/events.service.js';

export const roleSchema = z.object({ role: z.enum(['ADMIN', 'ORGANIZER', 'BUYER']) });

export async function listUsers(_req, res) {
  const users = await prisma.user.findMany({
    orderBy: { createdAt: 'desc' },
    select: {
      id: true,
      name: true,
      email: true,
      role: true,
      createdAt: true,
      _count: { select: { events: true, orders: { where: { status: 'PAID' } } } },
    },
  });
  res.json({ users: users.map(({ _count, ...u }) => ({ ...u, events: _count.events, purchases: _count.orders })) });
}

export async function changeRole(req, res) {
  const { id } = req.valid.params;
  if (id === req.user.id) throw badRequest('No puedes cambiar tu propio rol');
  const user = await prisma.user.update({ where: { id }, data: { role: req.body.role }, select: { id: true, role: true } });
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
