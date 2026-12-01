import Image from 'next/image';
import Link from 'next/link';
import { notFound } from 'next/navigation';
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
  const description = `${capitalize(dateLong(event.startsAt))} en ${event.venueName}. Elige tu butaca viendo el escenario en 3D.`;
  return {
    title: event.title,
    description,
    alternates: { canonical: `/eventos/${event.slug}` },
    openGraph: { title: event.title, description, type: 'website', images: event.imageUrl ? [{ url: event.imageUrl }] : [] },
    twitter: { card: 'summary_large_image', title: event.title, description },
  };
}

export default async function EventPage({ params }) {
  const { slug } = await params;
  const event = await getEvent(slug).catch(() => null);
  if (!event) notFound();

  const minPrice = Math.min(...event.zones.map((z) => z.price));
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000';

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
    location: { '@type': 'Place', name: event.venueName, address: { '@type': 'PostalAddress', addressLocality: 'Lima', addressCountry: 'PE' } },
    organizer: { '@type': 'Organization', name: event.organizer },
    offers: event.zones.map((z) => ({
      '@type': 'Offer',
      name: z.name,
      price: z.price,
      priceCurrency: 'PEN',
      availability: event.availability.available > 0 ? 'https://schema.org/InStock' : 'https://schema.org/SoldOut',
      url: `${siteUrl}/eventos/${event.slug}`,
    })),
  };

  return (
    <article>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, '\\u003c') }} />

      <div className="relative h-[42vh] min-h-72 overflow-hidden">
        {event.imageUrl && <Image src={event.imageUrl} alt={event.title} fill priority sizes="100vw" className="object-cover" />}
        <div className="absolute inset-0 bg-gradient-to-t from-background via-background/60 to-transparent" />
        <div className="absolute inset-x-0 bottom-0 mx-auto max-w-6xl px-4 pb-8">
          {event.status !== 'PUBLISHED' && (
            <span className="mb-3 inline-block rounded-full bg-accent/20 px-3 py-1 text-xs text-accent">Borrador (solo tú lo ves)</span>
          )}
          <h1 className="max-w-3xl font-display text-4xl font-semibold leading-tight sm:text-6xl">{event.title}</h1>
          <p className="mt-3 text-lg text-muted">
            {capitalize(dateLong(event.startsAt))} · {time(event.startsAt)} · {event.venueName}
          </p>
        </div>
      </div>

      <div className="mx-auto grid max-w-6xl gap-10 px-4 py-10 lg:grid-cols-[1fr_380px]">
        <div>
          <h2 className="font-display text-2xl font-semibold">Sobre el evento</h2>
          <p className="mt-4 whitespace-pre-line leading-relaxed text-muted">{event.description}</p>
          <p className="mt-6 text-sm text-muted">Organiza: {event.organizer}</p>
        </div>

        <aside className="card h-fit space-y-5 p-6 lg:sticky lg:top-24">
          <div>
            <p className="text-sm text-muted">Entradas desde</p>
            <p className="text-3xl font-semibold">{money(minPrice)}</p>
          </div>
          <ul className="space-y-2">
            {event.zones.map((z) => (
              <li key={z.id} className="flex items-center justify-between text-sm">
                <span className="flex items-center gap-2">
                  <span className="size-3 rounded-full" style={{ background: z.color }} aria-hidden />
                  {z.name}
                </span>
                <span className="font-medium">{money(z.price)}</span>
              </li>
            ))}
          </ul>
          <p className="text-sm text-muted">
            {event.availability.available} de {event.availability.total} butacas disponibles
          </p>
          {event.availability.available > 0 ? (
            <Link href={`/eventos/${event.slug}/butacas`} className="btn-primary w-full">
              Elegir butaca y ver la vista 3D
            </Link>
          ) : (
            <p className="rounded-xl bg-danger/10 p-3 text-center text-sm text-danger">Entradas agotadas</p>
          )}
        </aside>
      </div>
    </article>
  );
}
