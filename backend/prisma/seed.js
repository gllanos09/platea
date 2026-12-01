// Datos de demo. Ejecutar con: npm run db:seed
// ⚠️ Borra y recrea los eventos de la cuenta organizador@platea.dev.
import bcrypt from 'bcryptjs';
import { prisma } from '../src/lib/prisma.js';
import { createEvent } from '../src/services/events.service.js';

const PASSWORD = 'Platea2026!';
const img = (id) => `https://images.unsplash.com/photo-${id}?w=1600&q=80&auto=format&fit=crop`;
const inDays = (d, hour = 20) => {
  const date = new Date();
  date.setDate(date.getDate() + d);
  date.setUTCHours(hour + 5, 0, 0, 0); // hora de Lima (UTC-5)
  return date;
};

async function upsertUser(name, email, role) {
  const passwordHash = await bcrypt.hash(PASSWORD, 10);
  return prisma.user.upsert({ where: { email }, update: { name, role, passwordHash }, create: { name, email, role, passwordHash } });
}

async function main() {
  const admin = await upsertUser('Admin Platea', 'admin@platea.dev', 'ADMIN');
  const org = await upsertUser('Teatro Municipal Demo', 'organizador@platea.dev', 'ORGANIZER');
  const buyer = await upsertUser('Camila Rojas', 'comprador@platea.dev', 'BUYER');
  const buyer2 = await upsertUser('Diego Quispe', 'comprador2@platea.dev', 'BUYER');

  await prisma.event.deleteMany({ where: { organizerId: org.id } });

  const concierto = await createEvent(org.id, {
    title: 'Sinfonía bajo las estrellas',
    description:
      'La Orquesta Sinfónica interpreta a Vivaldi, Piazzolla y bandas sonoras de cine en una noche única. Elige tu butaca y mira el escenario desde ahí antes de comprar.',
    venueName: 'Teatro Municipal',
    venueTemplate: 'THEATER',
    startsAt: inDays(10),
    imageUrl: img('1507676184212-d03ab07a01bf'),
    prices: { VIP: 180, PLATEA: 120, MEZZANINE: 70 },
  });

  const conferencia = await createEvent(org.id, {
    title: 'DevFest Lima: Web del futuro',
    description:
      'Charlas sobre Next.js, arquitectura de APIs con Express y despliegue en la nube. Auditorio con filas escalonadas: revisa la vista desde tu asiento.',
    venueName: 'Auditorio Central',
    venueTemplate: 'AUDITORIUM',
    startsAt: inDays(4, 9),
    imageUrl: img('1540575467063-178a50c2df87'),
    prices: { FRONT: 60, MIDDLE: 45, BACK: 30 },
  });

  const rock = await createEvent(org.id, {
    title: 'Noche de rock acústico',
    description: 'Clásicos del rock latino en formato acústico e íntimo. Evento en preparación.',
    venueName: 'Teatro Municipal',
    venueTemplate: 'THEATER',
    startsAt: inDays(20),
    imageUrl: img('1501386761578-eac5c94b800a'),
    prices: { VIP: 150, PLATEA: 95, MEZZANINE: 55 },
  });

  await prisma.event.updateMany({ where: { id: { in: [concierto.id, conferencia.id] } }, data: { status: 'PUBLISHED' } });

  // Algunas ventas previas para que el panel del organizador no esté vacío.
  async function sell(user, eventId, picks, hoursAgo) {
    const seats = await prisma.seat.findMany({
      where: { eventId, OR: picks.map(([row, number]) => ({ row, number })) },
      include: { zone: true },
    });
    const total = seats.reduce((s, x) => s + Number(x.zone.price), 0);
    const paidAt = new Date(Date.now() - hoursAgo * 3600 * 1000);
    const order = await prisma.order.create({
      data: { userId: user.id, eventId, total, status: 'PAID', paidAt, expiresAt: paidAt, cardLast4: '4242', createdAt: paidAt },
    });
    await prisma.seat.updateMany({ where: { id: { in: seats.map((s) => s.id) } }, data: { status: 'SOLD' } });
    await prisma.ticket.createMany({
      data: seats.map((s, i) => ({ orderId: order.id, seatId: s.id, code: `PLT-DEMO${order.id.slice(0, 4).toUpperCase()}${i}` })),
    });
  }

  await sell(buyer, concierto.id, [['A', 7], ['A', 8]], 30);
  await sell(buyer2, concierto.id, [['D', 10], ['D', 11], ['D', 12]], 20);
  await sell(buyer2, concierto.id, [['K', 15], ['K', 16]], 6);
  await sell(buyer, conferencia.id, [['C', 8], ['C', 9]], 3);

  console.log('✅ Seed listo');
  console.table([
    { rol: 'ADMIN', email: admin.email },
    { rol: 'ORGANIZER', email: org.email },
    { rol: 'BUYER', email: buyer.email },
    { rol: 'BUYER', email: buyer2.email },
  ]);
  console.log(`Contraseña de todas las cuentas: ${PASSWORD}`);
  console.log(`Eventos: ${concierto.seatCount} + ${conferencia.seatCount} + ${rock.seatCount} butacas`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
