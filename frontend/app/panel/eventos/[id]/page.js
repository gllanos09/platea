import EventStats from '@/components/panel/EventStats';

export const metadata = { title: 'Estadísticas', robots: { index: false } };

export default async function EventStatsPage({ params }) {
  const { id } = await params;
  return <EventStats eventId={id} />;
}
