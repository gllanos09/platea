import { Suspense } from 'react';
import EventsBrowser from '@/components/EventsBrowser';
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
    <div className="mx-auto max-w-7xl px-4 py-6">
      {/* Los filtros se leen de la URL (?categoria=, ?q=) en el cliente; la lista base es estática (ISR). */}
      <Suspense>
        <EventsBrowser events={events} />
      </Suspense>
    </div>
  );
}
