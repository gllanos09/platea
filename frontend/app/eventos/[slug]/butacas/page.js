import { notFound } from 'next/navigation';
import SeatPicker from '@/components/SeatPicker';
import { getEvent } from '@/lib/events';

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const event = await getEvent(slug).catch(() => null);
  return { title: event ? `Butacas · ${event.title}` : 'Butacas', robots: { index: false } };
}

// Ruta protegida por middleware.js: requiere sesión.
export default async function SeatsPage({ params }) {
  const { slug } = await params;
  const event = await getEvent(slug).catch(() => null);
  if (!event || event.status !== 'PUBLISHED') notFound();
  return <SeatPicker event={event} />;
}
