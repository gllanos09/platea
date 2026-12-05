'use client';

import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { Armchair } from 'lucide-react';
import { Showcase } from '@/components/AuthForm';

const EASE = [0.22, 1, 0.36, 1];
const SLIDE = { type: 'spring', stiffness: 110, damping: 20, mass: 0.9 };

// Marco compartido de /login y /registro. Como es un layout, NO se vuelve a montar al cambiar
// entre las dos páginas: el escenario se desliza al otro lado y el formulario entra suavemente.
export default function AuthShell({ children }) {
  const pathname = usePathname();
  const isRegister = pathname.startsWith('/registro');

  return (
    <>
    <IntroCurtain />
    <div className="relative isolate overflow-hidden">
      {/* Fondo decorativo: luces de colores suaves y una trama de puntos */}
      {/* La máscara desvanece el fondo hacia abajo: sin ella, las luces se cortaban en seco al final del bloque. */}
      <div aria-hidden className="pointer-events-none absolute inset-0 -z-10 [mask-image:linear-gradient(to_bottom,black_55%,transparent)]">
        <motion.div
          className="absolute -top-40 right-[-10%] size-[34rem] rounded-full bg-primary/20 blur-3xl"
          animate={{ x: isRegister ? '-60vw' : 0 }}
          transition={{ duration: 1.1, ease: EASE }}
        />
        <div className="absolute bottom-[-12rem] left-[20%] size-[30rem] rounded-full bg-accent/20 blur-3xl" />
        <div className="absolute top-1/3 left-[-8rem] size-[22rem] rounded-full bg-[#a855f7]/15 blur-3xl" />
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_1px_1px,rgba(22,18,29,0.07)_1px,transparent_0)] [background-size:24px_24px] [mask-image:radial-gradient(ellipse_at_center,black_40%,transparent_75%)]" />
      </div>
    <div className="relative mx-auto max-w-6xl px-4 py-6 sm:py-10">

      <div className={`flex min-h-[calc(100dvh-10rem)] items-center gap-10 ${isRegister ? 'lg:flex-row-reverse' : 'lg:flex-row'}`}>
        <motion.div layout transition={SLIDE} className="hidden lg:block lg:h-[min(720px,calc(100dvh-10rem))] lg:w-[50%]">
          <Showcase isRegister={isRegister} />
        </motion.div>

        <motion.div layout transition={SLIDE} className="flex flex-1 flex-col justify-center">
          <motion.div
            key={pathname}
            initial={{ opacity: 0, x: isRegister ? -90 : 90, scale: 0.94, rotateY: isRegister ? 12 : -12, filter: 'blur(10px)' }}
            animate={{ opacity: 1, x: 0, scale: 1, rotateY: 0, filter: 'blur(0px)' }}
            transition={{ type: 'spring', stiffness: 90, damping: 16, delay: 0.12 }}
            style={{ transformPerspective: 1200 }}
          >
            {children}
          </motion.div>
        </motion.div>
      </div>
    </div>
    </div>
    </>
  );
}

// Pantalla de carga: un telón de teatro que se abre al entrar.
function IntroCurtain() {
  const reduce = useReducedMotion();
  const [show, setShow] = useState(true);

  useEffect(() => {
    const t = setTimeout(() => setShow(false), reduce ? 0 : 1300);
    return () => clearTimeout(t);
  }, [reduce]);

  const velvet =
    'bg-[repeating-linear-gradient(90deg,#4a0b22_0px,#7a1236_22px,#4a0b22_44px)] shadow-[inset_0_-40px_80px_rgba(0,0,0,0.45)]';

  return (
    <AnimatePresence>
      {show && (
        <motion.div className="fixed inset-0 z-[60] flex" exit={{ opacity: 1 }} transition={{ duration: 0.9 }} aria-hidden>
          <motion.div className={`h-full w-1/2 ${velvet}`} exit={{ x: '-100%' }} transition={{ duration: 0.9, ease: EASE }} />
          <motion.div className={`h-full w-1/2 ${velvet}`} exit={{ x: '100%' }} transition={{ duration: 0.9, ease: EASE }} />

          <motion.div
            className="absolute inset-0 grid place-items-center"
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.92 }}
            transition={{ duration: 0.35 }}
          >
            <div className="flex flex-col items-center gap-5 text-white">
              <motion.span
                className="grid size-16 place-items-center rounded-2xl bg-primary shadow-2xl shadow-primary/50"
                animate={{ scale: [1, 1.08, 1] }}
                transition={{ duration: 1.1, repeat: Infinity, ease: 'easeInOut' }}
              >
                <Armchair className="size-8" />
              </motion.span>
              <p className="font-display text-3xl font-extrabold tracking-tight">
                platea<span className="text-accent">.</span>
              </p>
              <div className="h-1 w-40 overflow-hidden rounded-full bg-white/15">
                <motion.div
                  className="h-full rounded-full bg-gradient-to-r from-accent to-primary"
                  initial={{ width: '0%' }}
                  animate={{ width: '100%' }}
                  transition={{ duration: 1.1, ease: 'easeInOut' }}
                />
              </div>
              <p className="text-xs uppercase tracking-[0.35em] text-white/60">Preparando la función</p>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
