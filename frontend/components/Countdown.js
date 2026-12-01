'use client';

import { useEffect, useState } from 'react';

export function useCountdown(until, onExpire) {
  const [left, setLeft] = useState(() => (until ? new Date(until) - Date.now() : 0));
  useEffect(() => {
    if (!until) return;
    let fired = false;
    const tick = () => {
      const ms = new Date(until) - Date.now();
      setLeft(ms);
      if (ms <= 0 && !fired) {
        fired = true;
        onExpire?.();
      }
    };
    tick();
    const id = setInterval(tick, 500);
    return () => clearInterval(id);
  }, [until]); // eslint-disable-line react-hooks/exhaustive-deps
  return Math.max(0, left);
}

export default function Countdown({ until, onExpire, className = '' }) {
  const ms = useCountdown(until, onExpire);
  const s = Math.ceil(ms / 1000);
  const label = `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
  return (
    <span className={`font-mono tabular-nums ${s <= 60 ? 'text-danger' : ''} ${className}`} aria-live="off">
      {label}
    </span>
  );
}
