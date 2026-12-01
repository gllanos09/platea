import Image from 'next/image';
import Link from 'next/link';
import { capitalize, dateLong, money, time } from '@/lib/format';

export default function EventCard({ event, priority = false }) {
  const { availability: a } = event;
  const pctLeft = a.total ? Math.round((a.available / a.total) * 100) : 0;
  return (
    <Link href={`/eventos/${event.slug}`} className="card group block overflow-hidden transition hover:border-accent/60">
      <div className="relative aspect-[16/9] overflow-hidden bg-surface-2">
        {event.imageUrl && (
          <Image
            src={event.imageUrl}
            alt={event.title}
            fill
            sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
            className="object-cover transition duration-500 group-hover:scale-105"
            priority={priority}
          />
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent" />
        <span className="absolute bottom-3 left-3 rounded-full bg-black/60 px-3 py-1 text-xs font-medium backdrop-blur">
          {capitalize(dateLong(event.startsAt))} · {time(event.startsAt)}
        </span>
      </div>
      <div className="space-y-3 p-5">
        <div>
          <h3 className="font-display text-xl font-semibold leading-snug group-hover:text-accent">{event.title}</h3>
          <p className="mt-1 text-sm text-muted">{event.venueName}</p>
        </div>
        <div className="flex items-end justify-between gap-3">
          <p className="text-sm">
            <span className="text-muted">Desde </span>
            <span className="text-lg font-semibold">{money(event.minPrice)}</span>
          </p>
          <p className={`text-xs ${pctLeft < 20 ? 'text-danger' : 'text-muted'}`}>
            {a.available} de {a.total} butacas libres
          </p>
        </div>
        <div className="h-1.5 overflow-hidden rounded-full bg-surface-2" aria-hidden>
          <div className="h-full rounded-full bg-accent" style={{ width: `${100 - pctLeft}%` }} />
        </div>
      </div>
    </Link>
  );
}
