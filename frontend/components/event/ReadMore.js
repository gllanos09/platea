'use client';

import { ChevronDown } from 'lucide-react';
import { useState } from 'react';

export default function ReadMore({ text }) {
  const [open, setOpen] = useState(false);
  const long = text.length > 260;
  return (
    <div>
      <p className={`whitespace-pre-line leading-relaxed text-foreground/80 ${!open && long ? 'line-clamp-4' : ''}`}>{text}</p>
      {long && (
        <button onClick={() => setOpen((o) => !o)} className="mx-auto mt-3 flex items-center gap-1 text-sm font-bold text-primary">
          {open ? 'Leer menos' : 'Leer más'} <ChevronDown className={`size-4 transition ${open ? 'rotate-180' : ''}`} />
        </button>
      )}
    </div>
  );
}
