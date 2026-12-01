import EventCard from '@/components/EventCard';
import { getPublishedEvents } from '@/lib/events';

export const revalidate = 30; // ISR: se regenera como máximo cada 30 s

export const metadata = {
  title: 'Eventos',
  description: 'Conciertos, obras y conferencias con vista 3D desde cada butaca.',
  alternates: { canonical: '/eventos' },
};

export default async function EventsPage() {
  const events = await getPublishedEvents();
  return (
    <div className="mx-auto max-w-6xl px-4 py-12">
      <h1 className="font-display text-4xl font-semibold sm:text-5xl">Próximos eventos</h1>
      <p className="mt-2 text-muted">Elige un evento, toca una butaca y mira el escenario desde ahí.</p>
      {events.length ? (
        <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {events.map((e, i) => (
            <EventCard key={e.id} event={e} priority={i < 3} />
          ))}
        </div>
      ) : (
        <p className="card mt-10 p-8 text-center text-muted">Aún no hay eventos publicados.</p>
      )}
    </div>
  );
}
