'use client';

import { useState } from 'react';

export default function ShareButtons({ title }) {
  const [copied, setCopied] = useState(false);
  const url = () => window.location.href;

  async function copy() {
    try {
      await navigator.clipboard.writeText(url());
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      /* el navegador bloqueó el portapapeles */
    }
  }

  return (
    <div className="flex gap-2">
      <a
        className="btn-ghost flex-1 !py-2"
        href="#"
        onClick={(e) => {
          e.preventDefault();
          window.open(`https://wa.me/?text=${encodeURIComponent(`${title} — ${url()}`)}`, '_blank', 'noopener');
        }}
      >
        WhatsApp
      </a>
      <button className="btn-ghost flex-1 !py-2" onClick={copy}>
        {copied ? '✓ Copiado' : 'Copiar enlace'}
      </button>
    </div>
  );
}
