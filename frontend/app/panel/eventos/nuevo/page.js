import EventForm from '@/components/panel/EventForm';

export const metadata = { title: 'Nuevo evento', robots: { index: false } };

export default function NewEventPage() {
  return <EventForm />;
}
