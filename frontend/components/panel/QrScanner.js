'use client';

import { CameraOff } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';

const CODE_RE = /PLT-[A-Z0-9]{6,16}/i;
const SCAN_EVERY_MS = 150; // ~7 lecturas por segundo: rápido sin calentar el celular

/**
 * Lector de QR con la cámara.
 * Usa el lector nativo del navegador (BarcodeDetector) si existe; si no (Chrome en Windows, Safari),
 * decodifica cada cuadro con jsQR. Llama a onCode con el código PLT-… encontrado.
 * Mientras `paused` es true no lee nada (por ejemplo, mientras se valida o se muestra el resultado).
 */
export default function QrScanner({ onCode, paused }) {
  const videoRef = useRef(null);
  const pausedRef = useRef(paused);
  const onCodeRef = useRef(onCode);
  const [error, setError] = useState(null);
  const [ready, setReady] = useState(false);

  pausedRef.current = paused;
  onCodeRef.current = onCode;

  useEffect(() => {
    let stream;
    let timer;
    let stopped = false;

    async function start() {
      if (!navigator.mediaDevices?.getUserMedia) {
        setError('Este navegador no permite usar la cámara. Escribe el código a mano.');
        return;
      }
      try {
        stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: { ideal: 'environment' }, width: { ideal: 1280 }, height: { ideal: 720 } },
          audio: false,
        });
      } catch (err) {
        setError(
          err.name === 'NotAllowedError'
            ? 'No diste permiso para usar la cámara. Actívalo en el candado de la barra de direcciones o escribe el código.'
            : 'No se encontró una cámara disponible. Escribe el código a mano.'
        );
        return;
      }
      if (stopped) return stream.getTracks().forEach((t) => t.stop());

      const video = videoRef.current;
      video.srcObject = stream;
      await video.play().catch(() => {});
      setReady(true);

      // Lector nativo si el navegador lo trae; si no, jsQR (se carga solo cuando hace falta).
      let detect;
      if ('BarcodeDetector' in window && (await window.BarcodeDetector.getSupportedFormats?.())?.includes('qr_code')) {
        const detector = new window.BarcodeDetector({ formats: ['qr_code'] });
        detect = async () => (await detector.detect(video))[0]?.rawValue;
      } else {
        const { default: jsQR } = await import('jsqr');
        const canvas = document.createElement('canvas');
        const ctx = canvas.getContext('2d', { willReadFrequently: true });
        detect = async () => {
          const w = video.videoWidth;
          const h = video.videoHeight;
          if (!w || !h) return null;
          // Se analiza a lo sumo 640 px de ancho: suficiente para un QR y mucho más rápido.
          const scale = Math.min(1, 640 / w);
          canvas.width = Math.round(w * scale);
          canvas.height = Math.round(h * scale);
          ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
          const img = ctx.getImageData(0, 0, canvas.width, canvas.height);
          return jsQR(img.data, img.width, img.height, { inversionAttempts: 'dontInvert' })?.data;
        };
      }

      const tick = async () => {
        if (stopped) return;
        if (!pausedRef.current && video.readyState >= 2) {
          try {
            const text = await detect();
            const code = text?.match(CODE_RE)?.[0];
            if (code && !pausedRef.current) onCodeRef.current(code.toUpperCase());
          } catch {
            /* cuadro ilegible: se intenta con el siguiente */
          }
        }
        timer = setTimeout(tick, SCAN_EVERY_MS);
      };
      tick();
    }

    start();
    return () => {
      stopped = true;
      clearTimeout(timer);
      stream?.getTracks().forEach((t) => t.stop()); // apaga la cámara al salir
    };
  }, []);

  if (error) {
    return (
      <div className="flex flex-col items-center gap-2 rounded-2xl bg-surface-2 px-6 py-10 text-center text-sm text-muted" role="alert">
        <CameraOff className="size-8" aria-hidden />
        {error}
      </div>
    );
  }

  return (
    <div className="relative aspect-square w-full overflow-hidden rounded-2xl bg-night sm:aspect-[4/3]">
      <video ref={videoRef} muted playsInline className="size-full object-cover" aria-label="Vista de la cámara para escanear el QR" />
      {/* Marco guía: indica dónde poner el QR. */}
      <div className="pointer-events-none absolute inset-0 grid place-items-center" aria-hidden>
        <div className={`relative size-56 transition-opacity duration-200 sm:size-64 ${paused ? 'opacity-30' : 'opacity-100'}`}>
          {['left-0 top-0 border-l-4 border-t-4 rounded-tl-2xl', 'right-0 top-0 border-r-4 border-t-4 rounded-tr-2xl', 'left-0 bottom-0 border-l-4 border-b-4 rounded-bl-2xl', 'right-0 bottom-0 border-r-4 border-b-4 rounded-br-2xl'].map((c) => (
            <span key={c} className={`absolute size-10 border-white ${c}`} />
          ))}
          {ready && !paused && <span className="absolute inset-x-3 top-1/2 h-0.5 animate-pulse rounded-full bg-primary shadow-[0_0_12px_2px] shadow-primary/70" />}
        </div>
      </div>
      {!ready && <p className="absolute inset-x-0 bottom-4 text-center text-sm text-white/70">Encendiendo la cámara…</p>}
    </div>
  );
}
