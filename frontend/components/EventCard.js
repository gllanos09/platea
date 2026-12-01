'use client';

import { motion } from 'motion/react';
import Image from 'next/image';
import Link from 'next/link';
import { categoryLabel } from '@/lib/categories';
import { dateShort, money, time } from '@/lib/format';

export default function EventCard({ event, priority = false }) {
  const { availability: a } = event;
  const pctLeft = a.total ? Math.round((a.available / a.total) * 100) : 0;
  const d = new Date(event.startsAt);
  const [day, month] = dateShort(d).split(' ');
  return (
    <motion.div whileHover={{ y: -6 }} transition={{ type: 'spring', stiffness: 300, damping: 22 }} className="h-full">
      <Link href={`/eventos/${event.slug}`} className="card group flex h-full flex-col overflow-hidden transition-shadow duration-300 hover:shadow-[0_24px_48px_-20px_rgb(26_20_35/0.35)]">
        <div className="relative aspect-[16/10] overflow-hidden bg-surface-2">
          {event.imageUrl && (
            <Image
              src={event.imageUrl}
              alt={event.title}
              fill
              sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
              className="object-cover transition duration-700 ease-out group-hover:scale-110"
              priority={priority}
            />
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent" />
          <span className="absolute left-3 top-3 rounded-full bg-white/90 px-3 py-1 text-xs font-semibold text-foreground backdrop-blur">
            {categoryLabel(event.category)}
          </span>
          <div className="absolute right-3 top-3 grid w-14 place-items-center rounded-xl bg-white py-1.5 text-center leading-none shadow-lg">
            <span className="font-display text-xl font-semibold">{day}</span>
            <span className="text-[11px] font-semibold uppercase text-primary">{month?.replace('.', '')}</span>
          </div>
          {pctLeft < 25 && (
            <span className="absolute bottom-3 left-3 rounded-full bg-primary px-3 py-1 text-xs font-semibold text-white">¡Últimas butacas!</span>
          )}
        </div>
        <div className="flex flex-1 flex-col gap-3 p-5">
          <div className="flex-1">
            <h3 className="font-display text-xl font-semibold leading-snug transition group-hover:text-primary">{event.title}</h3>
            <p className="mt-1 text-sm text-muted">
              {event.venueName}
              {event.district ? ` · ${event.district}` : ''} · {time(event.startsAt)}
            </p>
          </div>
          <div className="flex items-end justify-between gap-3">
            <p className="text-sm">
              <span className="text-muted">Desde </span>
              <span className="text-lg font-semibold">{money(event.minPrice)}</span>
            </p>
            <span className="translate-x-1 text-sm font-semibold text-primary opacity-0 transition duration-300 group-hover:translate-x-0 group-hover:opacity-100">
              Ver butacas →
            </span>
          </div>
        </div>
      </Link>
    </motion.div>
  );
}
