'use client';

import { ChevronLeft, ChevronRight, MapPin, Pause, Play } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import Image from 'next/image';
import Link from 'next/link';
import { useCallback, useEffect, useState } from 'react';
import { categoryLabel } from '@/lib/categories';
import { money, time } from '@/lib/format';

const INTERVAL = 6000;
const TZ = 'America/Lima';
const bannerDate = (d) =>
  new Intl.DateTimeFormat('es-PE', { weekday: 'short', day: 'numeric', month: 'short', timeZone: TZ })
    .format(new Date(d))
    .replace(/\./g, '')
    .toUpperCase();

export default function HeroCarousel({ events }) {
  const [i, setI] = useState(0);
  const [dir, setDir] = useState(1);
  const [paused, setPaused] = useState(false);
  const n = events.length;

  const go = useCallback(
    (next, d = 1) => {
      setDir(d);
      setI((next + n) % n);
    },
    [n]
  );

  useEffect(() => {
    if (paused || n < 2) return;
    const id = setTimeout(() => go(i + 1, 1), INTERVAL);
    return () => clearTimeout(id);
  }, [i, paused, n, go]);

  const e = events[i];
  return (
    <section
      className="relative aspect-[4/5] overflow-hidden rounded-3xl bg-night text-white sm:aspect-[16/8]"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      aria-roledescription="carrusel"
      aria-label="Eventos destacados"
    >
      <AnimatePresence initial={false} custom={dir} mode="popLayout">
        <motion.div
          key={e.id}
          custom={dir}
          initial={{ opacity: 0, x: dir * 60 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: dir * -60 }}
          transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
          className="absolute inset-0"
        >
          {e.imageUrl && <Image src={e.imageUrl} alt="" fill priority sizes="(min-width: 1024px) 900px, 100vw" className="kenburns object-cover" />}
          <div className="absolute inset-0 bg-gradient-to-t from-night via-night/50 to-transparent sm:bg-gradient-to-r sm:from-night sm:via-night/70 sm:to-transparent" />
          <div className="absolute inset-x-0 bottom-0 p-6 sm:inset-y-0 sm:right-auto sm:flex sm:max-w-[62%] sm:pl-20 sm:flex-col sm:justify-center sm:p-12">
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2, duration: 0.5 }}>
              <span className="rounded-full bg-primary px-3 py-1 text-xs font-bold uppercase tracking-wide">{categoryLabel(e.category)}</span>
              <h2 className={`mt-4 text-balance font-display font-extrabold uppercase leading-[0.95] ${e.title.length > 28 ? 'text-3xl sm:text-5xl' : 'text-4xl sm:text-6xl'}`}>{e.title}</h2>
              <p className="mt-4 text-lg font-bold text-accent-strong sm:text-xl">
                {bannerDate(e.startsAt)} <span className="text-white/50">|</span> {time(e.startsAt)}
              </p>
              <p className="mt-1 flex items-center gap-1.5 text-sm text-white/80">
                <MapPin className="size-4" /> {e.venueName}
                {e.district ? `, ${e.district}` : ''}
              </p>
              <div className="mt-6 flex flex-wrap items-center gap-3">
                <Link href={`/eventos/${e.slug}`} className="btn-primary !px-6 !py-3">
                  Comprar entradas
                </Link>
                <span className="text-sm text-white/80">
                  desde <b className="text-white">{money(e.minPrice)}</b>
                </span>
              </div>
            </motion.div>
          </div>
        </motion.div>
      </AnimatePresence>

      {n > 1 && (
        <>
          <button onClick={() => go(i - 1, -1)} className="absolute left-4 top-1/2 hidden size-11 -translate-y-1/2 place-items-center rounded-full bg-white/85 text-foreground shadow-lg transition hover:bg-white sm:grid" aria-label="Anterior">
            <ChevronLeft className="size-5" />
          </button>
          <button onClick={() => go(i + 1, 1)} className="absolute right-4 top-1/2 hidden size-11 -translate-y-1/2 place-items-center rounded-full bg-white/85 text-foreground shadow-lg transition hover:bg-white sm:grid" aria-label="Siguiente">
            <ChevronRight className="size-5" />
          </button>
          <div className="absolute right-5 top-5 flex items-center gap-2 sm:bottom-5 sm:left-1/2 sm:right-auto sm:top-auto sm:-translate-x-1/2">
            {events.map((ev, k) => (
              <button
                key={ev.id}
                onClick={() => go(k, k > i ? 1 : -1)}
                aria-label={`Ir a ${ev.title}`}
                className={`relative h-2 overflow-hidden rounded-full bg-white/35 transition-all ${k === i ? 'w-10' : 'w-2 hover:bg-white/60'}`}
              >
                {k === i && (
                  <motion.span
                    key={`${i}-${paused}`}
                    className="absolute inset-y-0 left-0 bg-white"
                    initial={{ width: paused ? '100%' : '0%' }}
                    animate={{ width: '100%' }}
                    transition={{ duration: paused ? 0 : INTERVAL / 1000, ease: 'linear' }}
                  />
                )}
              </button>
            ))}
            <button onClick={() => setPaused((p) => !p)} className="ml-1 grid size-7 place-items-center rounded-full bg-white/20 backdrop-blur" aria-label={paused ? 'Reanudar' : 'Pausar'}>
              {paused ? <Play className="size-3" /> : <Pause className="size-3" />}
            </button>
          </div>
        </>
      )}
    </section>
  );
}
