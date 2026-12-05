// Cartelera ampliada: artistas y recintos reales de Lima, con fines de DEMOSTRACIÓN ACADÉMICA.
// Ejecutar con: npm run db:seed:cartelera   (no borra los eventos de la demo principal)
// ⚠️ Platea no vende entradas reales. Los eventos reales usan su imagen oficial de difusión (Teleticket y prensa),
// enlazada desde su fuente; los partidos (fechas ilustrativas) y El Cascanueces usan fotos genéricas de Unsplash.
// Fechas y recintos según lo anunciado en Teleticket/Joinnus y prensa a dic. 2026; precios referenciales.
import bcrypt from 'bcryptjs';
import { prisma } from '../src/lib/prisma.js';
import { createEvent } from '../src/services/events.service.js';

// Imágenes oficiales de difusión de cada evento (se enlazan, no se copian al repositorio).
const TT = (file) => `https://cdn.teleticket.com.pe/images/eventos/${file}`;
const img = (id) => `https://images.unsplash.com/photo-${id}?w=1600&q=80&auto=format&fit=crop`;
const video = (id) => `https://assets.mixkit.co/videos/${id}/${id}-720.mp4`;
const at = (iso) => new Date(`${iso}-05:00`); // hora de Lima

const DEMO = '\n\nEvento de demostración académica: Platea no vende entradas reales para este espectáculo.';
const OFICIAL = (where) => `${DEMO} La venta oficial es en ${where}.`;

const VENUES = [
  {
    slug: 'estadio-nacional',
    name: 'Estadio Nacional',
    district: 'Cercado de Lima',
    address: 'Calle José Díaz s/n, Cercado de Lima',
    template: 'STADIUM',
    description: 'El estadio más emblemático del Perú. Modelo reducido con cancha y cuatro tribunas: Occidente, Oriente, Norte y Sur.',
  },
  {
    slug: 'estadio-san-marcos',
    name: 'Estadio San Marcos',
    district: 'Cercado de Lima',
    address: 'Ciudad Universitaria UNMSM, Av. Universitaria, Cercado de Lima',
    template: 'STADIUM',
    description: 'Estadio de la Universidad Nacional Mayor de San Marcos, escenario habitual de grandes conciertos.',
  },
  {
    slug: 'estadio-monumental',
    name: 'Estadio Monumental',
    district: 'Ate',
    address: 'Av. Javier Prado Este s/n, Ate',
    template: 'STADIUM',
    description: 'El estadio de mayor aforo del país. Modelo reducido con cancha y cuatro tribunas.',
  },
  {
    slug: 'estadio-alejandro-villanueva',
    name: 'Estadio Alejandro Villanueva',
    district: 'La Victoria',
    address: 'Av. Isabel la Católica s/n, La Victoria',
    template: 'STADIUM',
    description: 'Conocido como Matute, casa de Alianza Lima.',
  },
  {
    slug: 'anfiteatro-parque-de-la-exposicion',
    name: 'Anfiteatro del Parque de la Exposición',
    district: 'Cercado de Lima',
    address: 'Parque de la Exposición, Av. 28 de Julio, Cercado de Lima',
    template: 'THEATER',
    description: 'Anfiteatro al aire libre en pleno centro de Lima.',
  },
];

const EVENTS = [
  {
    title: 'Grupo 5 · Gira El Secreto 2027',
    category: 'CONCIERTO',
    venue: 'anfiteatro-parque-de-la-exposicion',
    startsAt: at('2027-04-02T19:30:00'),
    durationMin: 180,
    minAge: 0,
    imageUrl: 'https://mmo.aiircdn.com/766/6b09b565b2c312cf64c.jpg', // OIGO
    videoUrl: video(45568),
    prices: { VIP: 400, PLATEA: 180, MEZZANINE: 46 },
    description: 'La agrupación de cumbia más querida del Perú vuelve a Lima con la gira "El Secreto": nueve fechas que se agotaron en horas.' + OFICIAL('Teleticket'),
    trending: true,
  },
  {
    title: 'Grupo 5 · Gira El Secreto 2027 (función 17 de abril)',
    category: 'CONCIERTO',
    venue: 'anfiteatro-parque-de-la-exposicion',
    startsAt: at('2027-04-17T19:30:00'),
    durationMin: 180,
    minAge: 0,
    imageUrl: 'https://www.infobae.com/resizer/v2/JG6K5QS5KZHRXDQPVHXLYFBUIM.jpg?auth=14296da9b90cd27974b0435182b76f2b583725dc83cc813006ab420a8899e381&smart=true&width=1200&height=630&quality=85', // Infobae
    videoUrl: video(45568),
    prices: { VIP: 400, PLATEA: 180, MEZZANINE: 46 },
    description: 'Otra noche de "El Secreto" en el Anfiteatro del Parque de la Exposición.' + OFICIAL('Teleticket'),
  },
  {
    title: 'Karol G · Viajando por el mundo Tropitour',
    category: 'CONCIERTO',
    venue: 'estadio-san-marcos',
    startsAt: at('2027-01-22T21:00:00'),
    durationMin: 150,
    minAge: 0,
    imageUrl: TT('ven069v2_rs.jpg'),
    videoUrl: video(48507),
    prices: { CAMPO: 520, OCCIDENTE: 380, ORIENTE: 330, SUR: 190 },
    description: 'La Bichota regresa a Lima con su gira mundial. Mira desde el 3D cómo se ve el escenario desde el campo o desde las tribunas.' + OFICIAL('Teleticket'),
    trending: true,
  },
  {
    title: 'Don Omar · The Last King World Tour',
    category: 'CONCIERTO',
    venue: 'estadio-nacional',
    startsAt: at('2027-10-28T20:30:00'),
    durationMin: 140,
    minAge: 0,
    imageUrl: TT('csi055_rs.jpg'),
    videoUrl: video(48507),
    prices: { CAMPO: 450, OCCIDENTE: 320, ORIENTE: 280, SUR: 160 },
    description: 'El Rey del reguetón presenta su gira de despedida en el Estadio Nacional.' + OFICIAL('Teleticket'),
    trending: true,
  },
  {
    title: 'Slipknot + Marilyn Manson en Lima',
    category: 'CONCIERTO',
    venue: 'estadio-nacional',
    startsAt: at('2027-09-14T19:00:00'),
    durationMin: 210,
    minAge: 14,
    imageUrl: TT('csi047_rs.jpg'),
    videoUrl: video(48507),
    prices: { CAMPO: 480, OCCIDENTE: 350, ORIENTE: 300, SUR: 180 },
    description: 'Una noche de metal pesado con dos leyendas del género en un mismo escenario.' + OFICIAL('Teleticket'),
    trending: true,
  },
  {
    title: 'José Alberto "El Canario" · 50 aniversario',
    category: 'CONCIERTO',
    venue: 'estadio-san-marcos',
    startsAt: at('2027-04-03T20:00:00'),
    durationMin: 150,
    minAge: 0,
    imageUrl: TT('hys013_rs.jpg'),
    videoUrl: video(45568),
    prices: { CAMPO: 160, OCCIDENTE: 120, ORIENTE: 90, SUR: 42 },
    description: 'Medio siglo de salsa celebrado con sus grandes éxitos y una orquesta completa.' + OFICIAL('Teleticket'),
  },
  {
    title: 'Hohoho Sinfónico',
    category: 'CONCIERTO',
    venue: 'gran-teatro-nacional',
    startsAt: at('2026-12-17T19:30:00'),
    durationMin: 90,
    minAge: 0,
    imageUrl: 'https://diariocorreo.pe/resizer/v2/USGIZENNBVERFLMEVIHMOHK2QA.JPG?auth=e07b9d37ba74c1954a4deba0512b2a38c18a005f760e1e40e86ac4f1a4b68714&width=980&height=528&quality=75&smart=true', // Diario Correo
    videoUrl: video(45568),
    prices: { VIP: 120, PLATEA: 85, MEZZANINE: 45 },
    description: 'Villancicos y bandas sonoras navideñas en versión sinfónica, para ir en familia.' + OFICIAL('Joinnus'),
    trending: true,
  },
  {
    title: 'El Cascanueces',
    category: 'DANZA',
    venue: 'teatro-municipal-de-lima',
    startsAt: at('2026-12-20T17:00:00'),
    durationMin: 110,
    minAge: 3,
    imageUrl: img('1547153760-18fc86324498'),
    videoUrl: video(20965),
    prices: { VIP: 150, PLATEA: 95, MEZZANINE: 50 },
    description: 'El ballet navideño de Tchaikovsky: Clara, el Rey Ratón y el viaje al Reino de los Dulces.' + DEMO,
  },
  {
    title: 'Clásico: Alianza Lima vs. Universitario',
    category: 'DEPORTE',
    venue: 'estadio-alejandro-villanueva',
    startsAt: at('2027-03-07T15:30:00'),
    durationMin: 110,
    minAge: 0,
    imageUrl: img('1522778119026-d647f0596c20'),
    prices: { OCCIDENTE: 220, ORIENTE: 120, NORTE: 60, SUR: 50 },
    description: 'El partido más esperado del fútbol peruano. Elige tu tribuna y mira la cancha desde tu asiento.' + DEMO + ' La programación oficial de la Liga 1 2027 aún no se publica.',
    trending: true,
  },
  {
    title: 'Universitario vs. Sporting Cristal',
    category: 'DEPORTE',
    venue: 'estadio-monumental',
    startsAt: at('2027-02-21T20:00:00'),
    durationMin: 110,
    minAge: 0,
    imageUrl: img('1489944440615-453fc2b6a9a9'),
    prices: { OCCIDENTE: 180, ORIENTE: 100, NORTE: 45, SUR: 40 },
    description: 'Duelo de grandes en el Monumental.' + DEMO + ' La programación oficial de la Liga 1 2027 aún no se publica.',
  },
  {
    title: 'Sporting Cristal vs. Alianza Lima',
    category: 'DEPORTE',
    venue: 'estadio-nacional',
    startsAt: at('2027-03-28T18:00:00'),
    durationMin: 110,
    minAge: 0,
    imageUrl: img('1431324155629-1a6deb1dec8d'),
    prices: { OCCIDENTE: 160, ORIENTE: 90, NORTE: 40, SUR: 40 },
    description: 'Partido nocturno en el Estadio Nacional.' + DEMO + ' La programación oficial de la Liga 1 2027 aún no se publica.',
  },
  {
    title: 'Perú vs. Chile · Amistoso internacional',
    category: 'DEPORTE',
    venue: 'estadio-nacional',
    startsAt: at('2027-03-25T20:30:00'),
    durationMin: 110,
    minAge: 0,
    imageUrl: img('1517927033932-b3d18e61fb3a'),
    prices: { OCCIDENTE: 250, ORIENTE: 150, NORTE: 70, SUR: 70 },
    description: 'El Clásico del Pacífico. Partido ficticio de ejemplo para la demo de estadios.' + DEMO,
  },
];

async function main() {
  const password = await bcrypt.hash(`demo-${Date.now()}`, 10); // cuenta sin acceso: solo agrupa la cartelera
  const org = await prisma.user.upsert({
    where: { email: 'cartelera@platea.dev' },
    update: {},
    create: { name: 'Cartelera Platea (demo)', email: 'cartelera@platea.dev', passwordHash: password, role: 'ORGANIZER' },
  });


  const venue = {};
  for (const v of VENUES) venue[v.slug] = await prisma.venue.upsert({ where: { slug: v.slug }, update: v, create: v });
  for (const slug of ['gran-teatro-nacional', 'teatro-municipal-de-lima']) {
    venue[slug] = await prisma.venue.findUniqueOrThrow({ where: { slug } });
  }

  for (const { venue: slug, trending, ...data } of EVENTS) {
    // Si el evento ya existe, solo se actualizan sus textos e imágenes (mantiene su enlace y sus ventas).
    const existing = await prisma.event.findFirst({ where: { organizerId: org.id, title: data.title } });
    if (existing) {
      await prisma.event.update({
        where: { id: existing.id },
        data: { imageUrl: data.imageUrl, videoUrl: data.videoUrl ?? null, description: data.description, startsAt: data.startsAt },
      });
      console.log(`  ${data.title} · actualizado`);
      continue;
    }
    const e = await createEvent(org.id, { ...data, venueId: venue[slug].id });
    await prisma.event.update({ where: { id: e.id }, data: { status: 'PUBLISHED' } });
    // Algo de público ya comprado para que el 3D muestre gente en las tribunas.
    const seats = await prisma.seat.findMany({ where: { eventId: e.id }, select: { id: true } });
    const share = trending ? 0.55 : 0.3;
    const sold = seats.filter((_, i) => (i * 2654435761) % 1000 < share * 1000).map((s) => s.id);
    await prisma.seat.updateMany({ where: { id: { in: sold } }, data: { status: 'SOLD' } });
    console.log(`  ${data.title} · ${seats.length} butacas · ${sold.length} vendidas`);
  }
  console.log(`✅ Cartelera lista: ${EVENTS.length} eventos en ${VENUES.length} recintos nuevos`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
