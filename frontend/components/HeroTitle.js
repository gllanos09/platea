'use client';

import { motion } from 'motion/react';

const WORDS = ['Mira', 'el', 'escenario', 'desde', 'tu', 'butaca'];

export default function HeroTitle() {
  return (
    <h1 className="mt-6 max-w-4xl font-display text-5xl font-semibold leading-[1.02] sm:text-7xl">
      {WORDS.map((w, i) => (
        <motion.span
          key={i}
          className="mr-[0.22em] inline-block"
          initial={{ opacity: 0, y: 40, filter: 'blur(8px)' }}
          animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
          transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1], delay: 0.1 + i * 0.07 }}
        >
          {w}
        </motion.span>
      ))}
      <motion.em
        className="inline-block bg-gradient-to-r from-accent-strong via-accent to-primary bg-clip-text not-italic text-transparent"
        initial={{ opacity: 0, y: 40, filter: 'blur(8px)' }}
        animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
        transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1], delay: 0.6 }}
      >
        antes de pagar.
      </motion.em>
    </h1>
  );
}
