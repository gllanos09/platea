import { CalendarDays, MapPin } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import { categoryLabel } from '@/lib/categories';
import { money, time } from '@/lib/format';

const TZ = 'America/Lima';
const chipDate = (d) => {
  const f = new Intl.DateTimeFormat('es-PE', { day: '2-digit', month: 'short', year: '2-digit', timeZone: TZ }).formatToParts(new Date(d));
  const get = (t) => f.find((p) => p.type === t)?.value ?? '';
  return `${get('day')} ${get('month').replace('.', '').toUpperCase()} '${get('year')}`;
};

// Tarjeta estilo afiche (como en las boleterías): imagen, fecha, lugar, título y precio.
export default function EventCard({ event, priority = false }) {
  const a = event.availability;
  const left = a.total ? a.available / a.total : 1;
  return (
    <Link href={`/eventos/${event.slug}`} className="group block">
      <div className="relative aspect-square overflow-hidden rounded-2xl bg-surface-2 transition-[transform,box-shadow] duration-300 ease-out group-hover:-translate-y-1 group-hover:shadow-xl group-hover:shadow-night/15">
        {event.imageUrl && (
          <Image
            src={event.imageUrl}
            alt={event.title}
            fill
            sizes="(min-width: 1280px) 280px, (min-width: 768px) 25vw, 50vw"
            className="object-cover transition-transform duration-500 ease-out group-hover:scale-105"
            priority={priority}
          />
        )}
        <span className="absolute left-2.5 top-2.5 rounded-full bg-black/55 px-2.5 py-1 text-xs font-semibold text-white backdrop-blur">
          {categoryLabel(event.category)}
        </span>
        {left < 0.25 && <span className="absolute bottom-2.5 left-2.5 rounded-full bg-primary px-2.5 py-1 text-xs font-bold text-white">Últimas entradas</span>}
        <span className="absolute inset-x-0 bottom-0 translate-y-full bg-primary py-2.5 text-center text-sm font-bold text-white transition-transform duration-300 ease-out group-hover:translate-y-0">
          Comprar entradas
        </span>
      </div>
      <div className="mt-3 flex flex-wrap gap-1.5">
        <span className="chip bg-primary/10 text-primary">
          <CalendarDays className="size-3.5" /> {chipDate(event.startsAt)}
        </span>
        <span className="chip">
          <MapPin className="size-3.5" /> {event.district ?? 'Lima'}
        </span>
      </div>
      <h3 className="mt-2 line-clamp-2 text-[15px] font-bold uppercase leading-snug">{event.title}</h3>
      <p className="mt-0.5 line-clamp-1 text-sm text-muted">
        {event.venueName} · {time(event.startsAt)}
      </p>
      <p className="mt-1.5 text-sm text-muted">
        Desde <span className="font-bold text-foreground">{money(event.minPrice)}</span>
      </p>
    </Link>
  );
}
