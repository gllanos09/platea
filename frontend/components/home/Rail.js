'use client';

import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';

// Fila horizontal desplazable con flechas (táctil: se arrastra con el dedo).
export default function Rail({ children, label, className = '' }) {
  const ref = useRef(null);
  const [edges, setEdges] = useState({ start: true, end: false });

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const update = () => setEdges({ start: el.scrollLeft < 8, end: el.scrollLeft + el.clientWidth > el.scrollWidth - 8 });
    update();
    el.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update);
    return () => {
      el.removeEventListener('scroll', update);
      window.removeEventListener('resize', update);
    };
  }, []);

  const scroll = (d) => ref.current?.scrollBy({ left: d * ref.current.clientWidth * 0.85, behavior: 'smooth' });

  return (
    <div className="group/rail relative">
      <div ref={ref} role="region" aria-label={label} tabIndex={0} className={`no-scrollbar -mx-4 flex snap-x snap-mandatory gap-4 overflow-x-auto scroll-px-4 px-4 pb-2 ${className}`}>
        {children}
      </div>
      {!edges.start && (
        <button onClick={() => scroll(-1)} className="absolute -left-3 top-[38%] hidden size-11 -translate-y-1/2 place-items-center rounded-full bg-white text-foreground shadow-lg ring-1 ring-border transition-transform active:scale-95 md:grid" aria-label={`Anterior: ${label}`}>
          <ChevronLeft className="size-5" />
        </button>
      )}
      {!edges.end && (
        <button onClick={() => scroll(1)} className="absolute -right-3 top-[38%] hidden size-11 -translate-y-1/2 place-items-center rounded-full bg-white text-foreground shadow-lg ring-1 ring-border transition-transform active:scale-95 md:grid" aria-label={`Siguiente: ${label}`}>
          <ChevronRight className="size-5" />
        </button>
      )}
    </div>
  );
}
