import Link from 'next/link';
import EventCard from '@/components/EventCard';
import { getPublishedEvents } from '@/lib/events';

export const revalidate = 30;

const STEPS = [
  ['1', 'Toca una butaca', 'Cada asiento del mapa es interactivo.'],
  ['2', 'Mira el escenario', 'La cámara 3D se ubica en ese asiento exacto.'],
  ['3', 'Resérvala 5 minutos', 'Nadie más puede tomarla mientras pagas.'],
];

export default async function HomePage() {
  const events = (await getPublishedEvents()).slice(0, 3);
  return (
    <>
      <section className="relative overflow-hidden">
        <div className="pointer-events-none absolute inset-x-0 -top-40 mx-auto h-[480px] max-w-3xl rounded-full bg-accent/15 blur-3xl" />
        <div className="relative mx-auto max-w-6xl px-4 py-20 sm:py-28">
          <p className="text-sm font-medium uppercase tracking-[0.2em] text-accent">Entradas con vista previa</p>
          <h1 className="mt-4 max-w-3xl font-display text-5xl font-semibold leading-[1.05] sm:text-7xl">
            Mira el escenario desde tu butaca <em className="text-accent">antes</em> de pagar.
          </h1>
          <p className="mt-6 max-w-xl text-lg text-muted">
            Toca cualquier asiento y Platea te muestra en 3D lo que vas a ver. Sin sorpresas, sin columnas tapando el show.
          </p>
          <div className="mt-10 flex flex-wrap gap-3">
            <Link href="/eventos" className="btn-primary">
              Ver eventos
            </Link>
            <Link href="/registro" className="btn-ghost">
              Organizar un evento
            </Link>
          </div>

          <ol className="mt-16 grid gap-4 sm:grid-cols-3">
            {STEPS.map(([n, title, text]) => (
              <li key={n} className="card p-5">
                <span className="font-display text-3xl text-accent">{n}</span>
                <p className="mt-2 font-semibold">{title}</p>
                <p className="mt-1 text-sm text-muted">{text}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {events.length > 0 && (
        <section className="mx-auto max-w-6xl px-4 pb-20">
          <div className="flex items-end justify-between">
            <h2 className="font-display text-3xl font-semibold">Próximamente</h2>
            <Link href="/eventos" className="text-sm text-accent hover:underline">
              Ver todos
            </Link>
          </div>
          <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {events.map((e) => (
              <EventCard key={e.id} event={e} />
            ))}
          </div>
        </section>
      )}
    </>
  );
}
