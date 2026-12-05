'use client';

import { AlertCircle, CheckCircle2 } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';

// Mensaje de éxito o error que aparece con una animación suave.
export default function Feedback({ msg }) {
  return (
    <div aria-live="polite">
      <AnimatePresence>
        {msg && (
          <motion.p
            key={msg.text}
            initial={{ opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className={`flex items-center gap-2 rounded-xl px-3.5 py-2.5 text-sm font-medium ${
              msg.ok ? 'bg-success/10 text-success' : 'bg-danger/10 text-danger'
            }`}
          >
            {msg.ok ? <CheckCircle2 className="size-4 shrink-0" aria-hidden /> : <AlertCircle className="size-4 shrink-0" aria-hidden />}
            {msg.text}
          </motion.p>
        )}
      </AnimatePresence>
    </div>
  );
}
