'use client';

import { Check, Heart, Share2 } from 'lucide-react';
import { useEffect, useState } from 'react';

// Botones redondos de "guardar" (favorito en este navegador) y compartir.
export default function ShareButtons({ title, slug }) {
  const [copied, setCopied] = useState(false);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    try {
      setSaved(JSON.parse(localStorage.getItem('platea:favs') || '[]').includes(slug));
    } catch {
      /* almacenamiento no disponible */
    }
  }, [slug]);

  function toggleSave() {
    try {
      const favs = new Set(JSON.parse(localStorage.getItem('platea:favs') || '[]'));
      favs.has(slug) ? favs.delete(slug) : favs.add(slug);
      localStorage.setItem('platea:favs', JSON.stringify([...favs]));
      setSaved(favs.has(slug));
    } catch {
      setSaved((s) => !s);
    }
  }

  async function share() {
    const url = window.location.href;
    if (navigator.share) {
      try {
        await navigator.share({ title, url });
        return;
      } catch {
        /* el usuario canceló */
      }
    }
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      /* portapapeles bloqueado */
    }
  }

  const cls = 'grid size-11 place-items-center rounded-full border border-border bg-surface shadow-sm transition hover:border-foreground/30';
  return (
    <div className="flex gap-2">
      <button onClick={toggleSave} className={cls} aria-label={saved ? 'Quitar de guardados' : 'Guardar evento'} aria-pressed={saved}>
        <Heart className={`size-[18px] transition ${saved ? 'fill-primary text-primary' : ''}`} />
      </button>
      <button onClick={share} className={cls} aria-label="Compartir">
        {copied ? <Check className="size-[18px] text-success" /> : <Share2 className="size-[18px]" />}
      </button>
    </div>
  );
}
