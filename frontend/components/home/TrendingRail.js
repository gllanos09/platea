'use client';

import { ChevronDown, ChevronUp, Pause, Play, TrendingUp } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { dateShort, money } from '@/lib/format';

const INTERVAL = 3500;
const ITEM = 96; // alto de cada fila (px), incluye el espacio entre filas

// "Tendencias": lista vertical que avanza sola, como un ranking en vivo.
export default function TrendingRail({ events }) {
  const [i, setI] = useState(0);
  const [hover, setHover] = useState(false);
  const [paused, setPaused] = useState(false);
  const [reduced, setReduced] = useState(false);
  const n = events.length;
  const visible = Math.min(4, n);
  const max = Math.max(n - visible, 0);

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    setReduced(mq.matches);
  }, []);

  useEffect(() => {
    if (paused || hover || reduced || max === 0) return;
    const id = setTimeout(() => setI((k) => (k >= max ? 0 : k + 1)), INTERVAL);
    return () => clearTimeout(id);
  }, [i, paused, hover, reduced, max]);

  const step = (d) => setI((k) => Math.min(Math.max(k + d, 0), max));

  return (
    <aside
      className="card flex flex-col p-4 sm:p-5"
      aria-roledescription="carrusel"
      aria-label="Tendencias"
      onMouseEnter={() => setHover(true)}
      onMouseLeave={() => setHover(false)}
      onFocus={() => setHover(true)}
      onBlur={() => setHover(false)}
    >
      <div className="flex items-center justify-between gap-2">
        <h2 className="flex items-center gap-2 text-xl font-extrabold">
          <TrendingUp className="size-5 text-primary" aria-hidden /> Tendencias
        </h2>
        <div className="flex items-center gap-1">
          <button onClick={() => step(-1)} disabled={i === 0} className="grid size-9 place-items-center rounded-full text-muted transition hover:bg-surface-2 hover:text-foreground disabled:opacity-30" aria-label="Anterior">
            <ChevronUp className="size-5" />
          </button>
          <button onClick={() => step(1)} disabled={i >= max} className="grid size-9 place-items-center rounded-full text-muted transition hover:bg-surface-2 hover:text-foreground disabled:opacity-30" aria-label="Siguiente">
            <ChevronDown className="size-5" />
          </button>
          {!reduced && max > 0 && (
            <button onClick={() => setPaused((p) => !p)} className="grid size-9 place-items-center rounded-full text-muted transition hover:bg-surface-2 hover:text-foreground" aria-label={paused ? 'Reanudar' : 'Pausar'}>
              {paused ? <Play className="size-4" /> : <Pause className="size-4" />}
            </button>
          )}
        </div>
      </div>

      <div className="relative mt-3 overflow-hidden" style={{ height: visible * ITEM - 8 }}>
        <ol className="transition-transform duration-500 [transition-timing-function:cubic-bezier(0.77,0,0.175,1)]" style={{ transform: `translateY(-${i * ITEM}px)` }}>
          {events.map((e, k) => (
            <li key={e.id} style={{ height: ITEM - 8, marginBottom: 8 }}>
              <Link href={`/eventos/${e.slug}`} tabIndex={k < i || k >= i + visible ? -1 : 0} className="group flex h-full items-center gap-3 rounded-xl p-1.5 transition-colors hover:bg-surface-2">
                <span className="w-7 shrink-0 text-center font-display text-2xl font-extrabold text-primary/35 transition-colors group-hover:text-primary">{k + 1}</span>
                <span className="relative aspect-square h-full shrink-0 overflow-hidden rounded-xl bg-surface-2">
                  {e.imageUrl && <Image src={e.imageUrl} alt="" fill sizes="80px" className="object-cover" />}
                </span>
                <span className="min-w-0">
                  <span className="block text-xs font-bold uppercase text-primary">{dateShort(e.startsAt)}</span>
                  <span className="line-clamp-2 text-sm font-bold leading-snug">{e.title}</span>
                  <span className="block text-xs text-muted">desde {money(e.minPrice)}</span>
                </span>
              </Link>
            </li>
          ))}
        </ol>
      </div>

      {max > 0 && (
        <div className="mt-3 flex justify-center gap-1.5" aria-hidden>
          {Array.from({ length: max + 1 }, (_, k) => (
            <span key={k} className={`h-1.5 rounded-full transition-all duration-300 ${k === i ? 'w-5 bg-primary' : 'w-1.5 bg-border'}`} />
          ))}
        </div>
      )}
    </aside>
  );
}
