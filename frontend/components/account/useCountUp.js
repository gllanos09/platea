'use client';

import { animate, useReducedMotion } from 'motion/react';
import { useEffect, useState } from 'react';

// Anima un número desde 0 hasta su valor (respeta "reducir movimiento" del sistema).
export function useCountUp(value, duration = 1.1) {
  const reduce = useReducedMotion();
  const [display, setDisplay] = useState(reduce ? value : 0);

  useEffect(() => {
    if (reduce) {
      setDisplay(value);
      return undefined;
    }
    const controls = animate(0, value, { duration, ease: [0.22, 1, 0.36, 1], onUpdate: setDisplay });
    return () => controls.stop();
  }, [value, duration, reduce]);

  return display;
}
