'use client';

import { ArrowRight, CalendarDays, Flame, Sparkles } from 'lucide-react';
import { motion } from 'motion/react';
import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import EventCard from '@/components/EventCard';
import Rail from '@/components/home/Rail';
import { CATEGORIES } from '@/lib/categories';

// Los íconos se eligen aquí (un componente no puede viajar del servidor al cliente).
const ICONS = { TREND: Flame, WEEK: CalendarDays, NEW: Sparkles, ...Object.fromEntries(Object.entries(CATEGORIES).map(([k, c]) => [k, c.Icon])) };

const FIRST = 2; // secciones visibles al cargar
const STEP = 2; // secciones que se agregan cada vez que llegas al final

// Secciones de la portada que van apareciendo a medida que bajas.
export default function MoreSections({ sections }) {
  const [shown, setShown] = useState(FIRST);
  const sentinel = useRef(null);
  const done = shown >= sections.length;

  useEffect(() => {
    if (done || !sentinel.current) return;
    const io = new IntersectionObserver((entries) => entries[0].isIntersecting && setShown((n) => n + STEP), { rootMargin: '300px 0px' });
    io.observe(sentinel.current);
    return () => io.disconnect();
  }, [done, shown]);

  return (
    <>
      {sections.slice(0, shown).map((s, k) => {
        const Icon = ICONS[s.icon];
        return (
        <motion.section
          key={s.key}
          className="mt-12"
          initial={k < FIRST ? false : { opacity: 0, transform: 'translateY(16px)' }}
          animate={{ opacity: 1, transform: 'translateY(0px)' }}
          transition={{ duration: 0.4, ease: [0.23, 1, 0.32, 1] }}
        >
          <div className="flex items-end justify-between gap-4">
            <div>
              <h2 className="section-title flex items-center gap-2">
                {Icon && <Icon className="size-6 text-primary" aria-hidden />} {s.title}
              </h2>
              {s.subtitle && <p className="mt-1 text-muted">{s.subtitle}</p>}
            </div>
            {s.href && (
              <Link href={s.href} className="flex shrink-0 items-center gap-1 text-sm font-bold text-primary hover:underline">
                Ver todos <ArrowRight className="size-4" />
              </Link>
            )}
          </div>
          <div className="mt-5">
            <Rail label={s.title}>
              {s.events.map((e) => (
                <div key={e.id} className="w-[46%] shrink-0 snap-start sm:w-56 lg:w-60">
                  <EventCard event={e} />
                </div>
              ))}
            </Rail>
          </div>
        </motion.section>
        );
      })}

      {!done && (
        <div ref={sentinel} className="mt-12 grid grid-cols-2 gap-4 sm:grid-cols-4" aria-hidden>
          {Array.from({ length: 4 }, (_, k) => (
            <div key={k} className="aspect-square animate-pulse rounded-2xl bg-surface-2" />
          ))}
        </div>
      )}
    </>
  );
}
