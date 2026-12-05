import { Armchair, Box, CalendarDays, CheckCircle2, ChevronRight, Clock, CreditCard, DoorOpen, IdCard, Info, MapPin, Navigation, QrCode, RotateCcw, Timer } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import EventCountdown from '@/components/event/EventCountdown';
import EventMedia from '@/components/event/EventMedia';
import ReadMore from '@/components/event/ReadMore';
import ShareButtons from '@/components/event/ShareButtons';
import { Reveal } from '@/components/motion';
import { CATEGORIES, categoryLabel } from '@/lib/categories';
import { getEvent, getPublishedEvents } from '@/lib/events';
import { capitalize, dateLong, money, time } from '@/lib/format';

export const revalidate = 30;

// Pre-genera en el build las páginas de los eventos publicados (SSG + ISR).
export async function generateStaticParams() {
  const events = await getPublishedEvents();
  return events.map((e) => ({ slug: e.slug }));
}

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const event = await getEvent(slug).catch(() => null);
  if (!event) return { title: 'Evento no encontrado' };
  const description = `${categoryLabel(event.category)} · ${capitalize(dateLong(event.startsAt))} en ${event.venueName}. Elige tu butaca viendo el escenario en 3D.`;
  return {
    title: event.title,
    description,
    alternates: { canonical: `/eventos/${event.slug}` },
    openGraph: { title: event.title, description, type: 'website', images: event.imageUrl ? [{ url: event.imageUrl }] : [] },
    twitter: { card: 'summary_large_image', title: event.title, description },
  };
}

const youtubeId = (url) => url?.match(/(?:youtu\.be\/|v=|embed\/)([\w-]{11})/)?.[1];

function duration(min) {
  if (!min) return 'Por confirmar';
  const h = Math.floor(min / 60);
  const m = min % 60;
  return h ? `${h} h${m ? ` ${m} min` : ''}` : `${m} min`;
}

// Clasificación por edad, como en cines y boleterías.
function rating(minAge) {
  if (!minAge) return { code: 'APT', text: 'Apto para todo público', cls: 'bg-success' };
  if (minAge < 14) return { code: `+${minAge}`, text: `Recomendado para mayores de ${minAge} años`, cls: 'bg-sky-600' };
  return { code: `+${minAge}`, text: `Solo mayores de ${minAge} años`, cls: 'bg-primary' };
}

export default async function EventPage({ params }) {
  const { slug } = await params;
  const event = await getEvent(slug).catch(() => null);
  if (!event) notFound();

  const minPrice = Math.min(...event.zones.map((z) => z.price));
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000';
  const doors = new Date(new Date(event.startsAt).getTime() - 60 * 60 * 1000);
  const a = event.availability;
  const yt = youtubeId(event.videoUrl);
  const address = event.venue?.address ?? event.venueName;
  const buyHref = `/eventos/${event.slug}/butacas`;
  const r = rating(event.minAge);
  const Cat = CATEGORIES[event.category];
  const mapsQuery = encodeURIComponent(`${event.venueName}, ${address}, Lima, Perú`);
  const d = new Date(event.startsAt);
  const weekday = new Intl.DateTimeFormat('es-PE', { weekday: 'short', timeZone: 'America/Lima' }).format(d).replace('.', '');
  const dayMonth = new Intl.DateTimeFormat('es-PE', { day: '2-digit', month: 'short', year: '2-digit', timeZone: 'America/Lima' }).format(d).replace(/\./g, '');

  // Artistas reales usados solo como demo: se avisa en pantalla y no se publican "ofertas" para buscadores.
  const demo = /demostración académica/i.test(event.description ?? '');

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Event',
    name: event.title,
    description: event.description,
    startDate: event.startsAt,
    eventStatus: 'https://schema.org/EventScheduled',
    eventAttendanceMode: 'https://schema.org/OfflineEventAttendanceMode',
    image: event.imageUrl ? [event.imageUrl] : undefined,
    location: {
      '@type': 'Place',
      name: event.venueName,
      address: { '@type': 'PostalAddress', streetAddress: address, addressLocality: 'Lima', addressCountry: 'PE' },
    },
    organizer: { '@type': 'Organization', name: event.organizer },
    offers: demo ? undefined : event.zones.map((z) => ({
      '@type': 'Offer',
      name: z.name,
      price: z.price,
      priceCurrency: 'PEN',
      availability: z.available > 0 ? 'https://schema.org/InStock' : 'https://schema.org/SoldOut',
      url: `${siteUrl}/eventos/${event.slug}`,
    })),
  };

  return (
    <article className="pb-28">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, '\\u003c') }} />

      <div className="mx-auto max-w-7xl px-4">
        {/* Migas de pan */}
        <nav className="flex items-center gap-1.5 py-4 text-sm text-muted" aria-label="Ruta">
          <Link href="/" className="hover:text-foreground">
            Inicio
          </Link>
          <ChevronRight className="size-3.5" />
          <Link href="/eventos" className="hover:text-foreground">
            Eventos
          </Link>
          <ChevronRight className="size-3.5" />
          <Link href={`/eventos?categoria=${event.category}`} className="hover:text-foreground">
            {Cat?.label}
          </Link>
          <ChevronRight className="size-3.5" />
          <span className="truncate font-medium text-foreground">{event.title}</span>
        </nav>

        <div className="grid gap-6 lg:grid-cols-[1fr_400px]">
          {/* Columna principal */}
          <div className="min-w-0 space-y-6">
            <div className="card overflow-hidden">
              <EventMedia event={event} />
              <div className="p-6 sm:p-8">
                <div className="flex items-start justify-between gap-4">
                  <div className="flex flex-wrap gap-2">
                    <span className="chip">
                      {Cat && <Cat.Icon className="size-3.5" />} {categoryLabel(event.category)}
                    </span>
                    <span className="chip">
                      <MapPin className="size-3.5" /> {event.venue?.district ?? 'Lima'}
                    </span>
                    {event.status !== 'PUBLISHED' && <span className="chip bg-accent/20 text-foreground">Borrador</span>}
                  </div>
                  <ShareButtons title={event.title} slug={event.slug} />
                </div>
                <h1 className="mt-3 text-3xl font-extrabold uppercase leading-tight sm:text-4xl">{event.title}</h1>
                <p className="mt-1 text-muted">
                  Presenta <span className="font-semibold text-foreground">{event.organizer}</span>
                </p>

                <dl className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
                  {[
                    [CalendarDays, 'Fecha', capitalize(dateLong(event.startsAt))],
                    [Clock, 'Hora', time(event.startsAt)],
                    [Timer, 'Duración', duration(event.durationMin)],
                    [DoorOpen, 'Puertas', time(doors)],
                  ].map(([Icon, label, value]) => (
                    <div key={label} className="rounded-xl bg-surface-2 p-3">
                      <dt className="flex items-center gap-1.5 text-xs font-semibold text-muted">
                        <Icon className="size-3.5" /> {label}
                      </dt>
                      <dd className="mt-1 text-sm font-bold">{value}</dd>
                    </div>
                  ))}
                </dl>

                {demo && (
                  <p className="mt-6 flex gap-2 rounded-xl border border-amber-300 bg-amber-50 p-3 text-sm text-amber-900">
                    <Info className="mt-0.5 size-4 shrink-0" aria-hidden />
                    <span>
                      <b>Demo académica.</b> Este evento existe, pero Platea es un proyecto de clase: aquí no se venden entradas reales. Puedes probar el flujo completo con la tarjeta de prueba.
                    </span>
                  </p>
                )}

                <h2 className="mt-8 text-xl font-extrabold">Descripción</h2>
                <div className="mt-3">
                  <ReadMore text={event.description} />
                </div>

                <div className="mt-6 flex items-center gap-3 border-t border-border pt-5">
                  <span className={`grid h-9 min-w-9 place-items-center rounded-lg px-1.5 text-xs font-extrabold text-white ${r.cls}`}>{r.code}</span>
                  <span className="text-sm font-medium">{r.text}</span>
                </div>
              </div>
            </div>

            <Reveal className="card overflow-hidden">
              <div className="p-6 sm:p-8">
                <h2 className="text-xl font-extrabold">Ubicación</h2>
                <span className="chip mt-4">
                  <MapPin className="size-3.5" /> {event.venueName}
                </span>
                <p className="mt-3">{address}, Lima</p>
                {event.venue?.description && <p className="mt-1 text-sm text-muted">{event.venue.description}</p>}
                <a
                  className="btn-ghost mt-4 !border-foreground"
                  href={`https://www.google.com/maps/search/?api=1&query=${mapsQuery}`}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <Navigation className="size-4" /> ¿Cómo llegar?
                </a>
              </div>
              <iframe className="h-72 w-full border-t border-border" src={`https://www.google.com/maps?q=${mapsQuery}&z=16&output=embed`} title={`Mapa de ${event.venueName}`} loading="lazy" referrerPolicy="no-referrer-when-downgrade" />
            </Reveal>

            {yt && (
              <Reveal className="card overflow-hidden p-6 sm:p-8">
                <h2 className="text-xl font-extrabold">Video</h2>
                <div className="mt-4 aspect-video overflow-hidden rounded-xl">
                  <iframe className="size-full" src={`https://www.youtube-nocookie.com/embed/${yt}`} title={`Video de ${event.title}`} allow="encrypted-media; picture-in-picture" allowFullScreen loading="lazy" />
                </div>
              </Reveal>
            )}

            <Reveal className="card p-6 sm:p-8">
              <h2 className="text-xl font-extrabold">Información importante</h2>
              <ul className="mt-4 grid gap-x-6 gap-y-4 sm:grid-cols-2">
                {[
                  [QrCode, 'Entrada digital', 'Muestra tu código QR desde el celular; no necesitas imprimir.'],
                  [IdCard, 'Documento de identidad', 'Lleva tu DNI o carné de extranjería al ingresar.'],
                  [RotateCcw, 'Sin reingreso', 'Cada entrada se valida una sola vez en la puerta.'],
                  [DoorOpen, 'Apertura de puertas', `Desde las ${time(doors)}; llega con anticipación.`],
                  [CreditCard, 'Pago', 'Pasarela simulada: proyecto académico, no se realizan cobros.'],
                  [Armchair, 'Butacas numeradas', 'Tu butaca queda reservada 5 minutos mientras pagas.'],
                ].map(([Icon, t, text]) => (
                  <li key={t} className="flex gap-3">
                    <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-primary/10 text-primary">
                      <Icon className="size-5" />
                    </span>
                    <div>
                      <p className="font-bold">{t}</p>
                      <p className="text-sm text-muted">{text}</p>
                    </div>
                  </li>
                ))}
              </ul>
            </Reveal>
          </div>

          {/* Columna de compra */}
          <aside className="space-y-5 lg:sticky lg:top-[136px] lg:self-start">
            <div className="card p-6">
              <h2 className="text-xl font-extrabold">Fecha y hora</h2>
              <div className="mt-4 flex items-center justify-between rounded-xl border-2 border-primary bg-primary/5 p-3.5">
                <div className="text-sm">
                  <p className="flex items-center gap-2 font-bold capitalize">
                    <CalendarDays className="size-4 text-primary" /> {weekday} {dayMonth}
                  </p>
                  <p className="mt-1 flex items-center gap-2 text-muted">
                    <Clock className="size-4" /> {time(event.startsAt)}
                  </p>
                </div>
                <CheckCircle2 className="size-6 fill-primary text-white" />
              </div>
              <div className="mt-4">
                <p className="mb-2 text-xs font-semibold text-muted">Faltan</p>
                <EventCountdown startsAt={event.startsAt} />
              </div>
            </div>

            <div className="card overflow-hidden">
              <div className="p-6 pb-3">
                <h2 className="text-xl font-extrabold">Entradas</h2>
                <p className="text-sm text-muted">Butacas numeradas · precio por persona</p>
              </div>
              <ul className="divide-y divide-border border-y border-border">
                {event.zones.map((z) => {
                  const known = Number.isFinite(z.available);
                  const soldOut = known && z.available === 0;
                  const few = known && !soldOut && z.available / z.total < 0.2;
                  return (
                    <li key={z.id} className="flex items-center gap-3 px-6 py-4">
                      <span className="h-10 w-1.5 shrink-0 rounded-full" style={{ background: z.color }} aria-hidden />
                      <div className="min-w-0 flex-1">
                        <p className="flex items-center gap-1.5 text-sm font-bold uppercase">
                          <Armchair className="size-4 text-muted" /> {z.name}
                        </p>
                        <p className={`text-xs ${few ? 'font-semibold text-primary' : 'text-muted'}`}>
                          {!known ? 'Butacas numeradas' : soldOut ? 'Agotado' : few ? `¡Quedan ${z.available}!` : `${z.available} disponibles`}
                        </p>
                      </div>
                      <span className={`font-extrabold ${soldOut ? 'text-muted line-through' : ''}`}>{money(z.price)}</span>
                    </li>
                  );
                })}
              </ul>
              <div className="flex gap-3 bg-night p-5 text-white">
                <Box className="size-6 shrink-0 text-accent" />
                <p className="text-sm">
                  <b>Vista 3D incluida.</b> <span className="text-white/70">Antes de pagar verás el escenario desde la butaca que elijas.</span>
                </p>
              </div>
            </div>
          </aside>
        </div>
      </div>

      {/* Barra de compra fija (como en las boleterías) */}
      <div className="fixed inset-x-0 bottom-0 z-30 border-t border-border bg-surface/95 shadow-[0_-12px_32px_-16px_rgb(22_18_29/0.2)] backdrop-blur-lg">
        <div className="mx-auto flex max-w-7xl items-center gap-4 px-4 py-3">
          <div className="relative hidden size-12 shrink-0 overflow-hidden rounded-lg sm:block">
            {event.imageUrl && <Image src={event.imageUrl} alt="" fill sizes="48px" className="object-cover" />}
          </div>
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-bold uppercase">{event.title}</p>
            <p className="text-sm text-muted">
              Desde <b className="text-foreground">{money(minPrice)}</b>
              <span className="hidden sm:inline"> · {a.available} butacas disponibles</span>
            </p>
          </div>
          {a.available > 0 ? (
            <Link href={buyHref} className="btn-primary !px-8 !py-3.5 text-base">
              Elegir butacas
            </Link>
          ) : (
            <span className="rounded-full bg-surface-2 px-6 py-3 font-bold text-muted">Agotado</span>
          )}
        </div>
      </div>
    </article>
  );
}
