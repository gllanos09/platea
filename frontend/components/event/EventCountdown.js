'use client';

import { useEffect, useState } from 'react';

function parts(ms) {
  const s = Math.max(0, Math.floor(ms / 1000));
  return [
    [Math.floor(s / 86400), 'días'],
    [Math.floor((s % 86400) / 3600), 'horas'],
    [Math.floor((s % 3600) / 60), 'min'],
    [s % 60, 'seg'],
  ];
}

export default function EventCountdown({ startsAt }) {
  const [now, setNow] = useState(null); // null en el servidor para evitar desajustes de hidratación
  useEffect(() => {
    setNow(Date.now());
    const id = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(id);
  }, []);
  const values = now == null ? null : parts(new Date(startsAt) - now);

  return (
    <div className="grid grid-cols-4 gap-2" aria-label="Tiempo para el evento">
      {(values ?? parts(0)).map(([v, label]) => (
        <div key={label} className="rounded-xl bg-surface-2 py-2 text-center">
          <p className="font-display text-2xl font-semibold tabular-nums">{values ? String(v).padStart(2, '0') : '--'}</p>
          <p className="text-[11px] uppercase tracking-wider text-muted">{label}</p>
        </div>
      ))}
    </div>
  );
}
