// Datos de demo. Ejecutar con: npm run db:seed
// ⚠️ Borra y recrea los eventos de la cuenta organizador@platea.dev.
// Los recintos son lugares reales de Lima; los eventos son FICTICIOS (proyecto académico).
// La distribución de butacas de cada recinto es un modelo referencial, no el plano oficial.
import bcrypt from 'bcryptjs';
import { prisma } from '../src/lib/prisma.js';
import { createEvent } from '../src/services/events.service.js';

const PASSWORD = 'Platea2026!';
const img = (id) => `https://images.unsplash.com/photo-${id}?w=1600&q=80&auto=format&fit=crop`;
const video = (id) => `https://assets.mixkit.co/videos/${id}/${id}-720.mp4`; // Mixkit (licencia libre)
const inDays = (d, hour = 20, min = 0) => {
  const date = new Date();
  date.setDate(date.getDate() + d);
  date.setUTCHours(hour + 5, min, 0, 0); // hora de Lima (UTC-5)
  return date;
};

const VENUES = [
  {
    slug: 'gran-teatro-nacional',
    name: 'Gran Teatro Nacional',
    district: 'San Borja',
    address: 'Av. Javier Prado Este 2225, San Borja',
    template: 'THEATER',
    description: 'Inaugurado en 2011, es el principal escenario de artes escénicas del país y sede de los elencos nacionales.',
  },
  {
    slug: 'teatro-municipal-de-lima',
    name: 'Teatro Municipal de Lima',
    district: 'Cercado de Lima',
    address: 'Jr. Ica 377, Cercado de Lima',
    template: 'THEATER',
    description: 'Teatro histórico del Centro de Lima, reabierto tras su restauración. Sede habitual de ópera, ballet y conciertos sinfónicos.',
  },
  {
    slug: 'teatro-canout',
    name: 'Teatro Canout',
    district: 'Miraflores',
    address: 'Av. Petit Thouars 4550, Miraflores',
    template: 'THEATER',
    description: 'Clásico teatro miraflorino, muy usado para comedia, stand-up y obras de gran formato.',
  },
  {
    slug: 'teatro-la-plaza',
    name: 'Teatro La Plaza',
    district: 'Miraflores',
    address: 'C.C. Larcomar, Malecón de la Reserva 610, Miraflores',
    template: 'AUDITORIUM',
    description: 'Sala contemporánea con platea escalonada frente al mar de Miraflores, referente del teatro independiente.',
  },
  {
    slug: 'teatro-peruano-japones',
    name: 'Teatro Peruano Japonés',
    district: 'Jesús María',
    address: 'Av. Gregorio Escobedo 803, Jesús María',
    template: 'AUDITORIUM',
    description: 'Auditorio del Centro Cultural Peruano Japonés, frecuente en conciertos, danza y espectáculos familiares.',
  },
  {
    slug: 'centro-de-convenciones-de-lima',
    name: 'Centro de Convenciones de Lima',
    district: 'San Borja',
    address: 'Av. de la Arqueología 206, San Borja',
    template: 'AUDITORIUM',
    description: 'Complejo para congresos y conferencias con auditorios de gran capacidad, junto al Museo de la Nación.',
  },
];

async function upsertUser(name, email, role) {
  const passwordHash = await bcrypt.hash(PASSWORD, 10);
  return prisma.user.upsert({ where: { email }, update: { name, role, passwordHash }, create: { name, email, role, passwordHash } });
}

async function main() {
  const admin = await upsertUser('Admin Platea', 'admin@platea.dev', 'ADMIN');
  const org = await upsertUser('Producciones Platea', 'organizador@platea.dev', 'ORGANIZER');
  const buyer = await upsertUser('Camila Rojas', 'comprador@platea.dev', 'BUYER');
  const buyer2 = await upsertUser('Diego Quispe', 'comprador2@platea.dev', 'BUYER');
  // Personal de puerta: solo valida entradas de los eventos de "Producciones Platea".
  const staff = await upsertUser('Lucía Puerta', 'puerta@platea.dev', 'STAFF');
  await prisma.user.update({ where: { id: staff.id }, data: { organizerId: org.id } });

  await prisma.event.deleteMany({ where: { organizerId: org.id } });

  const venue = {};
  for (const v of VENUES) {
    venue[v.slug] = await prisma.venue.upsert({ where: { slug: v.slug }, update: v, create: v });
  }

  const EVENTS = [
    {
      title: 'Sinfonía bajo las estrellas',
      category: 'CONCIERTO',
      venueId: venue['gran-teatro-nacional'].id,
      startsAt: inDays(10),
      durationMin: 110,
      minAge: 6,
      imageUrl: img('1465847899084-d164df4dedc6'),
      videoUrl: video(45568),
      prices: { VIP: 180, PLATEA: 120, MEZZANINE: 70 },
      description:
        'Una noche de grandes clásicos del cine y la música latinoamericana interpretados por una orquesta de 60 músicos.\n\nEl programa recorre bandas sonoras icónicas, valses peruanos en versión sinfónica y un cierre con Piazzolla. Elige tu butaca viendo el escenario en 3D: desde la mezzanine se aprecia toda la orquesta; desde la platea VIP, cada detalle de los solistas.',
    },
    {
      title: 'El lago de los cisnes',
      category: 'DANZA',
      venueId: venue['teatro-municipal-de-lima'].id,
      startsAt: inDays(12, 19, 30),
      durationMin: 135,
      minAge: 5,
      imageUrl: img('1518834107812-67b0b7c58434'),
      videoUrl: video(20965),
      prices: { VIP: 160, PLATEA: 110, MEZZANINE: 60 },
      description:
        'El ballet más famoso de Tchaikovsky en una puesta en escena clásica de dos actos con cuerpo de baile completo.\n\nUna historia de amor, hechizos y redención que, gracias a la vista 3D, puedes disfrutar desde la butaca que mejor encuadre el escenario.',
    },
    {
      title: 'Risas sin filtro',
      category: 'STANDUP',
      venueId: venue['teatro-canout'].id,
      startsAt: inDays(8, 21),
      durationMin: 90,
      minAge: 16,
      imageUrl: img('1527224857830-43a7acc85260'),
      videoUrl: video(13194),
      prices: { VIP: 120, PLATEA: 85, MEZZANINE: 50 },
      description:
        'Tres comediantes, un micrófono y cero filtro. Una noche de stand-up sobre la vida en Lima: el tráfico, las combis, la familia y el eterno "¿y qué vas a estudiar?".\n\nEspectáculo para mayores de 16 años.',
    },
    {
      title: 'Bodas de sangre',
      category: 'TEATRO',
      venueId: venue['teatro-la-plaza'].id,
      startsAt: inDays(15, 20),
      durationMin: 100,
      minAge: 14,
      imageUrl: img('1503095396549-807759245b35'),
      videoUrl: video(13222),
      prices: { FRONT: 95, MIDDLE: 75, BACK: 55 },
      description:
        'La tragedia de Federico García Lorca en una versión contemporánea: pasión, honor y destino en una boda que termina en huida.\n\nPlatea escalonada: desde cualquier fila tendrás buena visibilidad, compruébalo en la vista 3D antes de comprar.',
    },
    {
      title: 'El Principito: la obra',
      category: 'INFANTIL',
      venueId: venue['teatro-peruano-japones'].id,
      startsAt: inDays(13, 16),
      durationMin: 70,
      minAge: 0,
      imageUrl: img('1585699324551-f6c309eedeca'),
      videoUrl: video(48169),
      prices: { FRONT: 70, MIDDLE: 55, BACK: 40 },
      description:
        'El clásico de Antoine de Saint-Exupéry llevado al teatro con títeres, música en vivo y mucha imaginación. Ideal para ir en familia.\n\nLos niños mayores de 2 años pagan entrada.',
    },
    {
      title: 'Lima Web Summit 2026',
      category: 'CONFERENCIA',
      venueId: venue['centro-de-convenciones-de-lima'].id,
      startsAt: inDays(9, 9),
      durationMin: 480,
      minAge: 0,
      imageUrl: img('1540575467063-178a50c2df87'),
      videoUrl: video(13192),
      prices: { FRONT: 60, MIDDLE: 45, BACK: 30 },
      description:
        'Un día completo de charlas sobre desarrollo web moderno: Next.js, APIs con Express, bases de datos en la nube y despliegue continuo.\n\nIncluye networking y certificado de asistencia.',
    },
    {
      title: 'Noche de rock acústico',
      category: 'CONCIERTO',
      venueId: venue['teatro-canout'].id,
      startsAt: inDays(20),
      durationMin: 120,
      minAge: 12,
      imageUrl: img('1460723237483-7a6dc9d0b212'),
      videoUrl: video(48507),
      prices: { VIP: 150, PLATEA: 95, MEZZANINE: 55 },
      description: 'Clásicos del rock latino en formato acústico e íntimo. Evento en preparación.',
      draft: true,
    },
  ];

  const created = {};
  for (const { draft, ...data } of EVENTS) {
    const e = await createEvent(org.id, data);
    if (!draft) await prisma.event.update({ where: { id: e.id }, data: { status: 'PUBLISHED' } });
    created[data.title] = e;
  }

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

  const sinfonia = created['Sinfonía bajo las estrellas'].id;
  await sell(buyer, sinfonia, [['A', 7], ['A', 8]], 30);
  await sell(buyer2, sinfonia, [['D', 10], ['D', 11], ['D', 12]], 20);
  await sell(buyer2, sinfonia, [['K', 15], ['K', 16]], 6);
  await sell(buyer, created['Lima Web Summit 2026'].id, [['C', 8], ['C', 9]], 3);
  await sell(buyer2, created['Risas sin filtro'].id, [['B', 6], ['B', 7], ['B', 8], ['B', 9]], 12);

  // Limpia cuentas de la prueba de concurrencia.
  await prisma.user.deleteMany({ where: { email: { startsWith: 'carga' }, orders: { none: {} } } });

  console.log('✅ Seed listo');
  console.table([
    { rol: 'ADMIN', email: admin.email },
    { rol: 'ORGANIZER', email: org.email },
    { rol: 'BUYER', email: buyer.email },
    { rol: 'BUYER', email: buyer2.email },
    { rol: 'STAFF', email: staff.email },
  ]);
  console.log(`Contraseña de todas las cuentas: ${PASSWORD}`);
  console.log(`${VENUES.length} recintos · ${EVENTS.length} eventos`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
