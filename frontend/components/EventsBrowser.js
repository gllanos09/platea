'use client';

import { AnimatePresence, motion } from 'motion/react';
import { useMemo, useState } from 'react';
import EventCard from '@/components/EventCard';
import { CATEGORIES } from '@/lib/categories';

const normalize = (s) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();

export default function EventsBrowser({ events }) {
  const [category, setCategory] = useState('ALL');
  const [query, setQuery] = useState('');

  const available = useMemo(() => new Set(events.map((e) => e.category)), [events]);
  const filtered = events.filter(
    (e) =>
      (category === 'ALL' || e.category === category) &&
      (!query || normalize(`${e.title} ${e.venueName} ${e.district ?? ''}`).includes(normalize(query)))
  );

  const chips = [['ALL', { label: 'Todos', icon: '✨' }], ...Object.entries(CATEGORIES).filter(([k]) => available.has(k))];

  return (
    <>
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1 md:mx-0 md:px-0" role="tablist" aria-label="Categorías">
          {chips.map(([key, c]) => (
            <button
              key={key}
              role="tab"
              aria-selected={category === key}
              onClick={() => setCategory(key)}
              className={`relative shrink-0 rounded-full px-4 py-2 text-sm font-medium transition ${
                category === key ? 'text-white' : 'border border-border bg-surface text-muted hover:text-foreground'
              }`}
            >
              {category === key && (
                <motion.span layoutId="chip" className="absolute inset-0 -z-0 rounded-full bg-foreground" transition={{ type: 'spring', stiffness: 400, damping: 32 }} />
              )}
              <span className="relative">
                {c.icon} {c.label}
              </span>
            </button>
          ))}
        </div>
        <label className="relative md:w-72">
          <span className="sr-only">Buscar</span>
          <span className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-muted" aria-hidden>
            ⌕
          </span>
          <input className="input !rounded-full !pl-9" placeholder="Buscar evento o recinto…" value={query} onChange={(e) => setQuery(e.target.value)} />
        </label>
      </div>

      <motion.div layout className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        <AnimatePresence mode="popLayout">
          {filtered.map((e, i) => (
            <motion.div
              key={e.id}
              layout
              initial={{ opacity: 0, y: 24, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, scale: 0.96 }}
              transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1], delay: Math.min(i * 0.05, 0.3) }}
            >
              <EventCard event={e} priority={i < 3} />
            </motion.div>
          ))}
        </AnimatePresence>
      </motion.div>
      {filtered.length === 0 && <p className="card mt-8 p-10 text-center text-muted">No encontramos eventos con ese filtro.</p>}
    </>
  );
}
