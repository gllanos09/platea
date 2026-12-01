import Link from 'next/link';
import { notFound } from 'next/navigation';
import EventCountdown from '@/components/event/EventCountdown';
import EventHero from '@/components/event/EventHero';
import ShareButtons from '@/components/event/ShareButtons';
import { Reveal } from '@/components/motion';
import { categoryLabel, CATEGORIES } from '@/lib/categories';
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
  if (!min) return null;
  const h = Math.floor(min / 60);
  const m = min % 60;
  return h ? `${h} h${m ? ` ${m} min` : ''}` : `${m} min`;
}

export default async function EventPage({ params }) {
  const { slug } = await params;
  const event = await getEvent(slug).catch(() => null);
  if (!event) notFound();

  const minPrice = Math.min(...event.zones.map((z) => z.price));
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000';
  const doors = new Date(new Date(event.startsAt).getTime() - 60 * 60 * 1000);
  const a = event.availability;
  const soldPct = Math.round(((a.total - a.available) / a.total) * 100);
  const yt = youtubeId(event.videoUrl);
  const address = event.venue?.address ?? event.venueName;
  const buyHref = `/eventos/${event.slug}/butacas`;

  // Datos estructurados (schema.org/Event) para que Google muestre el evento enriquecido.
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
    offers: event.zones.map((z) => ({
      '@type': 'Offer',
      name: z.name,
      price: z.price,
      priceCurrency: 'PEN',
      availability: a.available > 0 ? 'https://schema.org/InStock' : 'https://schema.org/SoldOut',
      url: `${siteUrl}/eventos/${event.slug}`,
    })),
  };

  const facts = [
    ['📅', 'Fecha', capitalize(dateLong(event.startsAt))],
    ['🕗', 'Hora', time(event.startsAt)],
    ['⏱️', 'Duración', duration(event.durationMin) ?? 'Por confirmar'],
    ['👥', 'Edad mínima', event.minAge ? `${event.minAge}+ años` : 'Todo público'],
  ];

  return (
    <article>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, '\\u003c') }} />

      <EventHero event={event}>
        <Reveal y={16}>
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-full bg-primary px-3 py-1 text-xs font-semibold">
              {CATEGORIES[event.category]?.icon} {categoryLabel(event.category)}
            </span>
            {event.status !== 'PUBLISHED' && <span className="rounded-full bg-accent px-3 py-1 text-xs font-semibold text-night">Borrador (solo tú lo ves)</span>}
            {soldPct >= 75 && <span className="rounded-full bg-white/15 px-3 py-1 text-xs font-semibold ring-1 ring-white/30">🔥 {soldPct}% vendido</span>}
          </div>
          <h1 className="mt-4 max-w-4xl font-display text-4xl font-semibold leading-[1.05] sm:text-6xl lg:text-7xl">{event.title}</h1>
          <p className="mt-4 text-lg text-white/80">
            {capitalize(dateLong(event.startsAt))} · {time(event.startsAt)} · {event.venueName}
            {event.venue?.district ? `, ${event.venue.district}` : ''}
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            {a.available > 0 && (
              <Link href={buyHref} className="btn-primary !px-7 !py-3 text-base">
                Comprar entradas · desde {money(minPrice)}
              </Link>
            )}
            <a href="#informacion" className="btn-light !px-7 !py-3 text-base">
              Más información
            </a>
          </div>
        </Reveal>
      </EventHero>

      {/* Datos rápidos */}
      <div className="border-b border-border bg-surface">
        <dl className="mx-auto grid max-w-6xl grid-cols-2 gap-px px-4 md:grid-cols-4">
          {facts.map(([icon, label, value]) => (
            <div key={label} className="flex items-center gap-3 py-5">
              <span className="text-2xl" aria-hidden>
                {icon}
              </span>
              <div>
                <dt className="text-xs uppercase tracking-wider text-muted">{label}</dt>
                <dd className="font-semibold">{value}</dd>
              </div>
            </div>
          ))}
        </dl>
      </div>

      <div id="informacion" className="mx-auto grid max-w-6xl scroll-mt-20 gap-10 px-4 py-12 lg:grid-cols-[1fr_380px]">
        <div className="min-w-0 space-y-12">
          <Reveal as="section">
            <h2 className="font-display text-3xl font-semibold">Sobre el evento</h2>
            <p className="mt-4 whitespace-pre-line text-lg leading-relaxed text-muted">{event.description}</p>
          </Reveal>

          {yt && (
            <Reveal as="section">
              <h2 className="font-display text-3xl font-semibold">Video</h2>
              <div className="card mt-4 aspect-video overflow-hidden">
                <iframe
                  className="size-full"
                  src={`https://www.youtube-nocookie.com/embed/${yt}`}
                  title={`Video de ${event.title}`}
                  allow="accelerometer; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                  loading="lazy"
                />
              </div>
            </Reveal>
          )}

          <Reveal as="section">
            <h2 className="font-display text-3xl font-semibold">Zonas y precios</h2>
            <div className="card mt-4 divide-y divide-border">
              {event.zones.map((z) => (
                <div key={z.id} className="flex items-center justify-between gap-4 px-5 py-4">
                  <span className="flex items-center gap-3 font-medium">
                    <span className="size-3.5 rounded-full ring-4 ring-surface-2" style={{ background: z.color }} aria-hidden />
                    {z.name}
                  </span>
                  <span className="text-lg font-semibold">{money(z.price)}</span>
                </div>
              ))}
            </div>
            <p className="mt-3 text-sm text-muted">Al elegir tu butaca podrás ver en 3D cómo se ve el escenario desde cada zona.</p>
          </Reveal>

          <Reveal as="section">
            <h2 className="font-display text-3xl font-semibold">Información importante</h2>
            <ul className="mt-4 grid gap-3 sm:grid-cols-2">
              {[
                ['🚪', 'Apertura de puertas', `${time(doors)} (una hora antes)`],
                ['🎟️', 'Entrada digital', 'Muestra el código QR desde tu celular. No necesitas imprimir.'],
                ['🪪', 'Documento', 'Lleva tu DNI o carné de extranjería.'],
                ['🔁', 'Sin reingreso', 'Cada entrada se valida una sola vez en la puerta.'],
                ['👶', 'Edad', event.minAge ? `Solo mayores de ${event.minAge} años.` : 'Apto para todo público.'],
                ['💳', 'Pago', 'Pasarela simulada (proyecto académico).'],
              ].map(([icon, title, text]) => (
                <li key={title} className="card flex gap-3 p-4">
                  <span className="text-xl" aria-hidden>
                    {icon}
                  </span>
                  <div>
                    <p className="font-semibold">{title}</p>
                    <p className="text-sm text-muted">{text}</p>
                  </div>
                </li>
              ))}
            </ul>
          </Reveal>

          <Reveal as="section">
            <h2 className="font-display text-3xl font-semibold">Ubicación</h2>
            <div className="card mt-4 overflow-hidden">
              <iframe
                className="h-72 w-full"
                src={`https://maps.google.com/maps?q=${encodeURIComponent(`${event.venueName}, ${address}, Lima, Perú`)}&z=16&output=embed`}
                title={`Mapa de ${event.venueName}`}
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
              />
              <div className="p-5">
                <p className="font-semibold">{event.venueName}</p>
                <p className="text-sm text-muted">{address}</p>
                {event.venue?.description && <p className="mt-2 text-sm text-muted">{event.venue.description}</p>}
                <a
                  className="mt-3 inline-block text-sm font-semibold text-primary hover:underline"
                  href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${event.venueName} ${address}`)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Cómo llegar →
                </a>
              </div>
            </div>
          </Reveal>

          <p className="text-sm text-muted">Organiza: {event.organizer}</p>
        </div>

        {/* Tarjeta de compra fija */}
        <aside className="h-fit space-y-4 lg:sticky lg:top-20">
          <div className="card space-y-5 p-6">
            <div className="flex items-end justify-between">
              <div>
                <p className="text-sm text-muted">Entradas desde</p>
                <p className="font-display text-4xl font-semibold">{money(minPrice)}</p>
              </div>
              <span className="text-right text-xs text-muted">
                {a.available} de {a.total}
                <br />
                butacas libres
              </span>
            </div>
            <div className="h-2 overflow-hidden rounded-full bg-surface-2" aria-hidden>
              <div className="h-full rounded-full bg-gradient-to-r from-accent to-primary" style={{ width: `${soldPct}%` }} />
            </div>
            <div>
              <p className="mb-2 text-sm text-muted">Comienza en</p>
              <EventCountdown startsAt={event.startsAt} />
            </div>
            {a.available > 0 ? (
              <Link href={buyHref} className="btn-primary w-full !py-3 text-base">
                Elegir butaca con vista 3D
              </Link>
            ) : (
              <p className="rounded-xl bg-danger/10 p-3 text-center text-sm font-semibold text-danger">Entradas agotadas</p>
            )}
            <ShareButtons title={event.title} />
          </div>
        </aside>
      </div>

      {/* Barra de compra en celulares */}
      {a.available > 0 && (
        <div className="fixed inset-x-0 bottom-0 z-30 border-t border-border bg-surface/95 p-3 backdrop-blur lg:hidden">
          <Link href={buyHref} className="btn-primary w-full !py-3">
            Comprar · desde {money(minPrice)}
          </Link>
        </div>
      )}
    </article>
  );
}
