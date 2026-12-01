'use client';

import { MotionConfig, motion } from 'motion/react';

const EASE = [0.22, 1, 0.36, 1]; // ease-out suave

// Respeta "reducir movimiento" del sistema operativo.
export function MotionProvider({ children }) {
  return <MotionConfig reducedMotion="user">{children}</MotionConfig>;
}

// Aparece con un leve desplazamiento hacia arriba cuando entra en pantalla.
export function Reveal({ children, delay = 0, y = 24, className, as = 'div' }) {
  const Tag = motion[as];
  return (
    <Tag
      className={className}
      initial={{ opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-60px' }}
      transition={{ duration: 0.6, ease: EASE, delay }}
    >
      {children}
    </Tag>
  );
}

// Contenedor que escalona la aparición de sus hijos <StaggerItem>.
export function Stagger({ children, className, delay = 0, step = 0.08 }) {
  return (
    <motion.div
      className={className}
      initial="hidden"
      whileInView="show"
      viewport={{ once: true, margin: '-60px' }}
      variants={{ hidden: {}, show: { transition: { staggerChildren: step, delayChildren: delay } } }}
    >
      {children}
    </motion.div>
  );
}

export function StaggerItem({ children, className }) {
  return (
    <motion.div
      className={className}
      variants={{ hidden: { opacity: 0, y: 28 }, show: { opacity: 1, y: 0, transition: { duration: 0.55, ease: EASE } } }}
    >
      {children}
    </motion.div>
  );
}

export { motion, EASE };
