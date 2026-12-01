'use client';

import { Volume2, VolumeX } from 'lucide-react';
import Image from 'next/image';
import { useRef, useState } from 'react';

const isMp4 = (url) => /\.(mp4|webm)(\?|$)/i.test(url || '');

// Portada del evento: video promocional en bucle (como los banners de las boleterías) o imagen.
export default function EventMedia({ event }) {
  const ref = useRef(null);
  const [ready, setReady] = useState(false);
  const [muted, setMuted] = useState(true);
  const hasVideo = isMp4(event.videoUrl);

  return (
    <div className="relative aspect-video overflow-hidden bg-night">
      {event.imageUrl && (
        <Image src={event.imageUrl} alt={event.title} fill priority sizes="(min-width: 1024px) 800px, 100vw" className={`object-cover transition-opacity duration-700 ${ready ? 'opacity-0' : 'opacity-100'}`} />
      )}
      {hasVideo && (
        <video
          ref={ref}
          className={`absolute inset-0 size-full object-cover transition-opacity duration-700 ${ready ? 'opacity-100' : 'opacity-0'}`}
          src={event.videoUrl}
          poster={event.imageUrl ?? undefined}
          autoPlay
          muted={muted}
          loop
          playsInline
          preload="metadata"
          onCanPlay={() => setReady(true)}
        />
      )}
      {hasVideo && ready && (
        <button
          onClick={() => setMuted((m) => !m)}
          className="absolute bottom-3 right-3 grid size-10 place-items-center rounded-full bg-black/55 text-white backdrop-blur transition hover:bg-black/75"
          aria-label={muted ? 'Activar sonido' : 'Silenciar'}
        >
          {muted ? <VolumeX className="size-4" /> : <Volume2 className="size-4" />}
        </button>
      )}
    </div>
  );
}
