'use client';

import Image from 'next/image';
import Link from 'next/link';
import { ArrowRight, CalendarDays, MapPin, Sparkles, Ticket } from 'lucide-react';
import { useCountdown } from '@/components/Countdown';
import { Reveal } from '@/components/motion';
import { capitalize, dateLong, time } from '@/lib/format';

export default function NextEventCard({ event }) {
  if (!event) return <EmptyAgenda />;

  return (
    <Reveal>
      <section className="relative overflow-hidden rounded-3xl bg-night text-white">
        {event.imageUrl && (
          <Image src={event.imageUrl} alt="" fill sizes="(max-width: 1024px) 100vw, 1024px" className="kenburns object-cover opacity-60" />
        )}
        <div aria-hidden className="absolute inset-0 bg-gradient-to-t from-night via-night/85 to-night/30 sm:bg-gradient-to-r" />

        <div className="relative grid gap-6 p-6 sm:p-8 lg:grid-cols-[1fr_auto] lg:items-end">
          <div className="min-w-0">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-primary px-3 py-1 text-xs font-semibold">
              <Sparkles className="size-3.5" aria-hidden /> Tu próxima función
            </span>
            <h2 className="mt-3 text-2xl font-extrabold sm:text-3xl">{event.title}</h2>
            <p className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-white/80">
              <span className="inline-flex items-center gap-1.5">
                <CalendarDays className="size-4" aria-hidden /> {capitalize(dateLong(event.startsAt))} · {time(event.startsAt)}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <MapPin className="size-4" aria-hidden /> {event.venueName}
              </span>
            </p>
            <ul className="mt-4 flex flex-wrap gap-2" aria-label="Tus butacas">
              {event.tickets.map((t) => (
                <li key={t.id} className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/10 px-3 py-1 text-xs font-semibold backdrop-blur-sm">
                  <span className="size-2 rounded-full" style={{ backgroundColor: t.seat.color }} aria-hidden />
                  {t.seat.zone} · Fila {t.seat.row} · {t.seat.number}
                </li>
              ))}
            </ul>
          </div>

          <div className="flex flex-col gap-4 lg:items-end">
            <CountdownBlocks until={event.startsAt} />
            <Link href="/mis-entradas" className="btn-light w-full sm:w-fit">
              <Ticket className="size-4" aria-hidden /> Ver mi entrada <ArrowRight className="size-4" aria-hidden />
            </Link>
          </div>
        </div>
      </section>
    </Reveal>
  );
}

function CountdownBlocks({ until }) {
  const ms = useCountdown(until);
  const total = Math.floor(ms / 1000);
  const parts = [
    ['días', Math.floor(total / 86400)],
    ['horas', Math.floor((total % 86400) / 3600)],
    ['min', Math.floor((total % 3600) / 60)],
    ['seg', total % 60],
  ];
  return (
    <div className="grid grid-cols-4 gap-2" aria-label={`Faltan ${parts[0][1]} días y ${parts[1][1]} horas`}>
      {parts.map(([label, value]) => (
        <div key={label} className="min-w-16 rounded-xl border border-white/10 bg-white/10 px-2 py-2 text-center backdrop-blur-sm">
          <p className="font-mono text-2xl font-bold tabular-nums">{String(value).padStart(2, '0')}</p>
          <p className="text-[10px] uppercase tracking-widest text-white/60">{label}</p>
        </div>
      ))}
    </div>
  );
}

function EmptyAgenda() {
  return (
    <Reveal>
      <section className="card relative overflow-hidden p-6 sm:p-8">
        <div aria-hidden className="absolute -right-10 -top-10 size-40 rounded-full bg-primary/10 blur-2xl" />
        <div className="relative flex flex-col items-start gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-widest text-primary">Tu agenda</p>
            <h2 className="mt-1 text-xl font-extrabold">Aún no tienes funciones próximas</h2>
            <p className="mt-1 text-sm text-muted">Elige una butaca, mira el escenario en 3D y aparta tu lugar.</p>
          </div>
          <Link href="/eventos" className="btn-primary shrink-0">
            Explorar eventos <ArrowRight className="size-4" aria-hidden />
          </Link>
        </div>
      </section>
    </Reveal>
  );
}
