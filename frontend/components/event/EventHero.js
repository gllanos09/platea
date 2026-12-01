'use client';

import { motion, useScroll, useTransform } from 'motion/react';
import Image from 'next/image';
import Link from 'next/link';
import { useRef, useState } from 'react';

const isMp4 = (url) => /\.(mp4|webm)(\?|$)/i.test(url || '');

// Portada del evento: video en bucle (sin sonido) con parallax; si no hay video, imagen con zoom lento.
export default function EventHero({ event, children }) {
  const ref = useRef(null);
  const [videoReady, setVideoReady] = useState(false);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end start'] });
  const y = useTransform(scrollYProgress, [0, 1], ['0%', '25%']);
  const fade = useTransform(scrollYProgress, [0, 0.8], [1, 0.3]);

  return (
    <section ref={ref} className="relative isolate min-h-[68vh] overflow-hidden bg-night text-white">
      <motion.div style={{ y }} className="absolute inset-0 -z-10">
        {event.imageUrl && (
          <Image src={event.imageUrl} alt="" fill priority sizes="100vw" className={`kenburns object-cover transition-opacity duration-700 ${videoReady ? 'opacity-0' : 'opacity-70'}`} />
        )}
        {isMp4(event.videoUrl) && (
          <video
            className={`absolute inset-0 size-full object-cover transition-opacity duration-1000 ${videoReady ? 'opacity-70' : 'opacity-0'}`}
            src={event.videoUrl}
            autoPlay
            muted
            loop
            playsInline
            preload="metadata"
            onCanPlay={() => setVideoReady(true)}
            aria-hidden
          />
        )}
      </motion.div>
      <div className="absolute inset-0 -z-10 bg-gradient-to-t from-night via-night/55 to-night/30" />

      <motion.div style={{ opacity: fade }} className="mx-auto flex min-h-[68vh] max-w-6xl flex-col px-4 pb-10 pt-6">
        <Link
          href="/eventos"
          className="group inline-flex w-fit items-center gap-2 rounded-full bg-white/10 px-4 py-2 text-sm font-medium ring-1 ring-white/20 backdrop-blur transition hover:bg-white/20"
        >
          <span className="transition group-hover:-translate-x-1">←</span> Volver a eventos
        </Link>
        <div className="mt-auto">{children}</div>
      </motion.div>
    </section>
  );
}
