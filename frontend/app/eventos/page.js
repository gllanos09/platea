import EventsBrowser from '@/components/EventsBrowser';
import { Reveal } from '@/components/motion';
import { getPublishedEvents } from '@/lib/events';

export const revalidate = 30; // ISR: se regenera como máximo cada 30 s

export const metadata = {
  title: 'Eventos en Lima',
  description: 'Conciertos, teatro, stand-up, danza y conferencias en Lima con vista 3D desde cada butaca.',
  alternates: { canonical: '/eventos' },
};

export default async function EventsPage() {
  const events = await getPublishedEvents();
  return (
    <div className="mx-auto max-w-6xl px-4 pb-12 pt-8">
      <Reveal>
        <p className="text-sm font-semibold uppercase tracking-[0.2em] text-primary">Cartelera</p>
        <h1 className="mt-2 font-display text-4xl font-semibold sm:text-6xl">Próximos eventos en Lima</h1>
        <p className="mt-3 max-w-xl text-lg text-muted">Elige un evento, toca una butaca y mira el escenario desde ahí antes de pagar.</p>
      </Reveal>
      <div className="mt-10">
        {events.length ? <EventsBrowser events={events} /> : <p className="card p-10 text-center text-muted">Aún no hay eventos publicados.</p>}
      </div>
    </div>
  );
}
