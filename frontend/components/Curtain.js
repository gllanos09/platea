'use client';

import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { motion } from 'motion/react';
import { Armchair } from 'lucide-react';

const EASE = [0.22, 1, 0.36, 1];
const VELVET =
  'bg-[repeating-linear-gradient(90deg,#4a0b22_0px,#7a1236_22px,#4a0b22_44px)] shadow-[inset_0_-40px_80px_rgba(0,0,0,0.45)]';
const KEY = 'platea:welcome';

// Telón de teatro. mode="close": se cierra y queda cerrado. mode="open": empieza cerrado y se abre.
export default function Curtain({ mode, message, sub, onDone }) {
  const closing = mode === 'close';
  const from = closing ? '-100%' : '0%';
  const to = closing ? '0%' : '-100%';
  const delay = closing ? 0 : 0.35;
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  if (!mounted) return null;

  // Portal al <body>: así cubre toda la pantalla aunque un padre tenga transformaciones (animaciones).
  return createPortal(
    <div className={`fixed inset-0 z-[70] flex overflow-hidden ${closing ? '' : 'pointer-events-none'}`} aria-live="polite">
      <motion.div className={`h-full w-1/2 ${VELVET}`} initial={{ x: from }} animate={{ x: to }} transition={{ duration: 0.8, ease: EASE, delay }} />
      <motion.div
        className={`h-full w-1/2 ${VELVET}`}
        initial={{ x: closing ? '100%' : '0%' }}
        animate={{ x: closing ? '0%' : '100%' }}
        transition={{ duration: 0.8, ease: EASE, delay }}
        onAnimationComplete={onDone}
      />
      <motion.div
        className="absolute inset-0 grid place-items-center px-6 text-center text-white"
        initial={{ opacity: closing ? 0 : 1, scale: closing ? 0.9 : 1 }}
        animate={{ opacity: closing ? 1 : [1, 1, 0], scale: closing ? 1 : [1, 1, 1.06] }}
        transition={closing ? { delay: 0.45, duration: 0.4 } : { duration: 0.75, times: [0, 0.6, 1] }}
      >
        <div className="flex flex-col items-center gap-4">
          <motion.span
            className="grid size-16 place-items-center rounded-2xl bg-primary shadow-2xl shadow-primary/50"
            animate={{ rotate: [0, -8, 8, 0] }}
            transition={{ duration: 0.8, delay: closing ? 0.5 : 0 }}
          >
            <Armchair className="size-8" aria-hidden />
          </motion.span>
          <p className="font-display text-4xl font-extrabold tracking-tight sm:text-5xl">{message}</p>
          {sub && <p className="text-sm uppercase tracking-[0.3em] text-white/70">{sub}</p>}
        </div>
      </motion.div>
    </div>,
    document.body,
  );
}

// Guarda el nombre para que la página de destino abra el telón con el saludo.
export function rememberWelcome(name) {
  try {
    sessionStorage.setItem(KEY, name);
  } catch {}
}

// Va en el layout raíz: si alguien acaba de ingresar, abre el telón en la página a la que llegó.
export function WelcomeCurtain() {
  const pathname = usePathname();
  const [name, setName] = useState(null);

  // El layout raíz no se vuelve a montar al navegar: por eso se revisa en cada cambio de ruta.
  useEffect(() => {
    try {
      const saved = sessionStorage.getItem(KEY);
      if (saved) {
        sessionStorage.removeItem(KEY);
        setName(saved);
      }
    } catch {}
  }, [pathname]);

  if (!name) return null;
  return <Curtain mode="open" message={`¡Bienvenido, ${name}!`} sub="Que empiece la función" onDone={() => setName(null)} />;
}
