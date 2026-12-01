'use client';

import { Search, SlidersHorizontal } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { useEffect, useMemo, useState } from 'react';
import EventCard from '@/components/EventCard';
import { CATEGORIES } from '@/lib/categories';

const normalize = (s) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
const DAY = 86400000;
const DATES = { ALL: 'Todas', WEEK: 'Próximos 7 días', MONTH: 'Próximos 30 días' };
const SORTS = { DATE: 'Más próximos', PRICE: 'Menor precio', POPULAR: 'Más vendidos' };

export default function EventsBrowser({ events }) {
  const params = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();
  const category = params.get('categoria') ?? 'ALL';
  const [query, setQuery] = useState(params.get('q') ?? '');
  const [date, setDate] = useState('ALL');
  const [district, setDistrict] = useState('ALL');
  const [sort, setSort] = useState('DATE');

  // Si se busca desde la cabecera estando ya en /eventos, actualiza el campo.
  const urlQ = params.get('q') ?? '';
  useEffect(() => setQuery(urlQ), [urlQ]);

  const districts = useMemo(() => [...new Set(events.map((e) => e.district).filter(Boolean))].sort(), [events]);

  function setCategory(value) {
    const next = new URLSearchParams(params);
    if (value === 'ALL') next.delete('categoria');
    else next.set('categoria', value);
    router.replace(`${pathname}${next.size ? `?${next}` : ''}`, { scroll: false });
  }

  const filtered = events
    .filter((e) => category === 'ALL' || e.category === category)
    .filter((e) => district === 'ALL' || e.district === district)
    .filter((e) => {
      const diff = new Date(e.startsAt) - Date.now();
      return date === 'ALL' || (date === 'WEEK' ? diff < 7 * DAY : diff < 30 * DAY);
    })
    .filter((e) => !query || normalize(`${e.title} ${e.venueName} ${e.district ?? ''}`).includes(normalize(query)))
    .sort((a, b) => {
      if (sort === 'PRICE') return a.minPrice - b.minPrice;
      if (sort === 'POPULAR') return a.availability.available / a.availability.total - b.availability.available / b.availability.total;
      return new Date(a.startsAt) - new Date(b.startsAt);
    });

  const title = category === 'ALL' ? 'Todos los eventos' : CATEGORIES[category]?.label;

  return (
    <>
      {/* Barra de filtros */}
      <div className="card grid gap-3 p-4 sm:grid-cols-2 lg:grid-cols-[2fr_1fr_1fr_1fr]">
        <Field label="Busca tu próximo evento">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted" />
            <input className="input !pl-10" placeholder="Evento, artista o recinto" value={query} onChange={(e) => setQuery(e.target.value)} />
          </div>
        </Field>
        <Select label="Fecha" value={date} onChange={setDate} options={DATES} />
        <Select label="Distrito" value={district} onChange={setDistrict} options={{ ALL: 'Todos', ...Object.fromEntries(districts.map((d) => [d, d])) }} />
        <Select label="Categoría" value={category} onChange={setCategory} options={{ ALL: 'Todas', ...Object.fromEntries(Object.entries(CATEGORIES).map(([k, c]) => [k, c.label])) }} />
      </div>

      <div className="mt-8 flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-3xl font-extrabold sm:text-4xl">{title}</h1>
          <p className="mt-1 text-sm text-muted">
            {filtered.length} evento{filtered.length === 1 ? '' : 's'} en Lima
          </p>
        </div>
        <label className="flex items-center gap-2 text-sm text-muted">
          <SlidersHorizontal className="size-4" /> Ordenar por
          <select value={sort} onChange={(e) => setSort(e.target.value)} className="rounded-full border border-border bg-surface px-3 py-2 font-semibold text-foreground">
            {Object.entries(SORTS).map(([k, v]) => (
              <option key={k} value={k}>
                {v}
              </option>
            ))}
          </select>
        </label>
      </div>

      <motion.div layout className="mt-6 grid grid-cols-2 gap-x-4 gap-y-10 md:grid-cols-3 lg:grid-cols-4">
        <AnimatePresence mode="popLayout">
          {filtered.map((e, i) => (
            <motion.div
              key={e.id}
              layout
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96 }}
              transition={{ duration: 0.35, delay: Math.min(i * 0.04, 0.25) }}
            >
              <EventCard event={e} priority={i < 4} />
            </motion.div>
          ))}
        </AnimatePresence>
      </motion.div>
      {filtered.length === 0 && (
        <div className="card mt-6 p-12 text-center">
          <p className="text-lg font-bold">No encontramos eventos</p>
          <p className="mt-1 text-muted">Prueba con otra fecha, distrito o categoría.</p>
        </div>
      )}
    </>
  );
}

function Field({ label, children }) {
  return (
    <div>
      <span className="mb-1.5 block text-xs font-semibold text-muted">{label}</span>
      {children}
    </div>
  );
}

function Select({ label, value, onChange, options }) {
  return (
    <Field label={label}>
      <select className="input cursor-pointer font-medium" value={value} onChange={(e) => onChange(e.target.value)}>
        {Object.entries(options).map(([k, v]) => (
          <option key={k} value={k}>
            {v}
          </option>
        ))}
      </select>
    </Field>
  );
}
