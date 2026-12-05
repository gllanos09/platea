import { notFound } from 'next/navigation';
import SeatPicker from '@/components/SeatPicker';
import { getEvent } from '@/lib/events';
import { getSessionUser } from '@/lib/server-api';

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const event = await getEvent(slug).catch(() => null);
  return { title: event ? `Butacas · ${event.title}` : 'Butacas', robots: { index: false } };
}

// Ruta protegida por middleware.js: requiere sesión.
export default async function SeatsPage({ params }) {
  const { slug } = await params;
  const [event, user] = await Promise.all([getEvent(slug).catch(() => null), getSessionUser()]);
  if (!event || event.status !== 'PUBLISHED') notFound();
  // Organizadores y admins pueden explorar la sala en 3D, pero solo los compradores compran.
  return <SeatPicker event={event} viewerRole={user?.role ?? 'BUYER'} />;
}
