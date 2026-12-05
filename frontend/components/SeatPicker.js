'use client';

import dynamic from 'next/dynamic';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ChevronLeft, Info, Timer, X, ZoomIn, ZoomOut } from 'lucide-react';
import Countdown from '@/components/Countdown';
import PurchaseSteps from '@/components/PurchaseSteps';
import SeatMap, { SeatMark } from '@/components/SeatMap';
import { api } from '@/lib/api';
import { money } from '@/lib/format';

// Three.js solo funciona en el navegador: se carga sin SSR y en un chunk aparte.
const SeatView3D = dynamic(() => import('@/components/SeatView3D'), {
  ssr: false,
  loading: () => <div className="grid h-full place-items-center text-sm text-muted">Cargando sala 3D…</div>,
});

const POLL_MS = 2000;

// Describe la vista de una butaca en palabras (distancia y ángulo al centro del escenario).
function describeView(seat) {
  const distance = Math.hypot(seat.x, seat.z + 1);
  const angle = Math.abs((Math.atan2(seat.x, seat.z + 3) * 180) / Math.PI);
  const side = angle < 12 ? 'Vista centrada' : angle < 28 ? 'Vista ligeramente lateral' : 'Vista lateral';
  const height = seat.y > 3 ? ' · en altura' : seat.y > 1.5 ? ' · elevada' : '';
  return `A ${distance.toFixed(1)} m del escenario · ${side}${height}`;
}

const ROLE_NAME = { ORGANIZER: 'organizador', ADMIN: 'administrador', STAFF: 'personal de puerta' };

export default function SeatPicker({ event, viewerRole = 'BUYER' }) {
  const canBuy = viewerRole === 'BUYER';
  const router = useRouter();
  const [seats, setSeats] = useState(null);
  const [selectedId, setSelectedId] = useState(null);
  const [mode, setMode] = useState('overview');
  const [busy, setBusy] = useState(false);
  const [toast, setToast] = useState(null);
  const [zoomed, setZoomed] = useState(false);
  const toastTimer = useRef();
  const mapScroll = useRef(null);

  // Al ampliar el mapa (celulares) se centra la vista en el medio de la sala.
  useEffect(() => {
    const el = mapScroll.current;
    if (zoomed && el) el.scrollLeft = (el.scrollWidth - el.clientWidth) / 2;
  }, [zoomed]);

  const zonesById = useMemo(() => Object.fromEntries(event.zones.map((z) => [z.id, z])), [event.zones]);

  const notify = useCallback((text, tone = 'info') => {
    setToast({ text, tone });
    clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToast(null), 3500);
  }, []);

  const load = useCallback(async () => {
    try {
      const data = await api(`/events/${event.id}/seats`);
      setSeats(data.seats);
    } catch {
      /* se reintenta en el próximo ciclo */
    }
  }, [event.id]);

  // Polling: el mapa se actualiza solo cada 2 s (y se pausa si la pestaña no está visible).
  useEffect(() => {
    load();
    const id = setInterval(() => document.visibilityState === 'visible' && load(), POLL_MS);
    return () => clearInterval(id);
  }, [load]);

  const selected = seats?.find((s) => s.id === selectedId) ?? null;
  const mine = useMemo(() => (seats ?? []).filter((s) => s.mine), [seats]);
  const total = mine.reduce((sum, s) => sum + zonesById[s.zoneId].price, 0);
  const holdUntil = mine.length ? mine.map((s) => s.heldUntil).sort()[0] : null;

  function select(id) {
    setSelectedId(id);
    setMode('seat');
  }

  async function reserve() {
    if (!selected) return;
    setBusy(true);
    try {
      await api(`/events/${event.id}/holds`, { method: 'POST', body: { seatIds: [selected.id] } });
      notify(`Fila ${selected.row} · Butaca ${selected.number} reservada por 5 minutos`, 'success');
    } catch (err) {
      notify(err.status === 409 ? 'Alguien la tomó justo antes que tú. Elige otra.' : err.message, 'error');
    } finally {
      await load();
      setBusy(false);
    }
  }

  async function release(seatId) {
    setBusy(true);
    try {
      await api(`/events/${event.id}/holds`, { method: 'DELETE', body: { seatIds: [seatId] } });
    } finally {
      await load();
      setBusy(false);
    }
  }

  async function checkout() {
    setBusy(true);
    try {
      const { order } = await api('/orders', { method: 'POST', body: { eventId: event.id } });
      router.push(`/checkout/${order.id}`);
    } catch (err) {
      notify(err.message, 'error');
      setBusy(false);
      load();
    }
  }

  if (!seats) {
    return <div className="grid h-[60vh] place-items-center text-muted">Cargando butacas…</div>;
  }

  const selZone = selected && zonesById[selected.zoneId];
  const selFree = selected && selected.status === 'AVAILABLE' && !selected.mine;

  return (
    <>
    <PurchaseSteps
      step={1}
      event={event}
      right={
        holdUntil && (
          <span className="flex items-center gap-2 rounded-full bg-primary/10 px-4 py-2 text-sm font-semibold text-primary">
            <Timer className="size-4" /> <Countdown until={holdUntil} onExpire={load} />
          </span>
        )
      }
    />
    <div className="mx-auto max-w-7xl px-4 pb-32 pt-6 lg:pb-10">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <Link href={`/eventos/${event.slug}`} className="flex items-center gap-1 text-sm font-medium text-muted hover:text-foreground">
            <ChevronLeft className="size-4" /> Volver al evento
          </Link>
          <h1 className="mt-1 text-2xl font-extrabold sm:text-3xl">Elige tus butacas</h1>
        </div>
        <Legend zones={event.zones} />
      </div>

      {!canBuy && (
        <p className="mt-4 flex items-start gap-2 rounded-xl border border-sky-200 bg-sky-50 p-3 text-sm text-sky-900">
          <Info className="mt-0.5 size-4 shrink-0" aria-hidden />
          <span>
            Estás con una cuenta de <b>{ROLE_NAME[viewerRole] ?? 'gestión'}</b>: puedes recorrer la sala y ver cada butaca en 3D, pero solo las cuentas de comprador pueden
            reservar y pagar.
          </span>
        </p>
      )}

      <div className="mt-6 grid gap-6 lg:grid-cols-[1fr_400px]">
        {/* Vista 3D */}
        <section className="relative h-[46vh] overflow-hidden rounded-2xl bg-night shadow-[0_24px_48px_-24px_rgb(26_20_35/0.6)] lg:h-[calc(100dvh-12rem)]" aria-label="Vista 3D de la sala">
          <SeatView3D seats={seats} zones={event.zones} selected={selected} mode={mode} template={event.venueTemplate} category={event.category} videoUrl={event.videoUrl} imageUrl={event.imageUrl} />
          <div className="absolute left-3 top-3 flex gap-1 rounded-full bg-black/60 p-1 text-sm backdrop-blur" role="group" aria-label="Cámara">
            <button
              onClick={() => setMode('seat')}
              disabled={!selected}
              aria-pressed={mode === 'seat'}
              className={`min-h-10 rounded-full px-4 font-medium transition-colors duration-150 disabled:opacity-40 ${mode === 'seat' ? 'bg-white text-night' : 'text-white/80 hover:text-white'}`}
            >
              Desde la butaca
            </button>
            <button
              onClick={() => setMode('overview')}
              aria-pressed={mode === 'overview'}
              className={`min-h-10 rounded-full px-4 font-medium transition-colors duration-150 ${mode === 'overview' ? 'bg-white text-night' : 'text-white/80 hover:text-white'}`}
            >
              Vista general
            </button>
          </div>
          <div className="pointer-events-none absolute inset-x-3 bottom-3 rounded-xl bg-black/60 px-4 py-2.5 text-sm text-white backdrop-blur">
            {selected ? (
              <>
                <span className="font-semibold">
                  Fila {selected.row} · Butaca {selected.number}
                </span>
                <span className="text-white/70"> — {describeView(selected)}</span>
                {mode === 'seat' && <span className="hidden text-white/60 sm:inline"> · Arrastra para mirar alrededor</span>}
              </>
            ) : (
              <span className="text-white/80">Toca una butaca en el mapa para ver el escenario desde ahí.</span>
            )}
          </div>
        </section>

        <div className="space-y-4">
          <section className="card relative p-4" aria-label="Mapa de butacas">
            <div ref={mapScroll} className={zoomed ? 'no-scrollbar max-h-[55vh] overflow-auto overscroll-contain rounded-lg' : ''}>
              <div style={{ width: zoomed ? '250%' : '100%' }}>
                <SeatMap seats={seats} zonesById={zonesById} selectedId={selectedId} onSelect={select} template={event.venueTemplate} category={event.category} />
              </div>
            </div>
            {/* En celulares las butacas son pequeñas: se puede ampliar el mapa y desplazarlo con el dedo. */}
            <button
              onClick={() => setZoomed((z) => !z)}
              aria-pressed={zoomed}
              className="btn-ghost absolute bottom-6 right-6 !px-3 !py-2 shadow-md lg:hidden"
            >
              {zoomed ? <ZoomOut className="size-4" aria-hidden /> : <ZoomIn className="size-4" aria-hidden />}
              {zoomed ? 'Ver toda la sala' : 'Ampliar mapa'}
            </button>
          </section>

          {selected && (
            <section className="card flex items-center justify-between gap-3 p-4" aria-live="polite">
              <div className="min-w-0">
                <p className="flex items-center gap-2 text-sm text-muted">
                  <span className="size-2.5 rounded-full" style={{ background: selZone.color }} />
                  {selZone.name}
                </p>
                <p className="font-semibold">
                  Fila {selected.row} · Butaca {selected.number} · {money(selZone.price)}
                </p>
              </div>
              {selected.mine ? (
                <button className="btn-ghost shrink-0" disabled={busy} onClick={() => release(selected.id)}>
                  Soltar
                </button>
              ) : selFree && !canBuy ? (
                <span className="shrink-0 rounded-full bg-surface-2 px-3 py-1.5 text-xs text-muted">Solo vista previa</span>
              ) : selFree ? (
                <button className="btn-primary shrink-0" disabled={busy || mine.length >= 6} onClick={reserve}>
                  Reservar
                </button>
              ) : (
                <span className="shrink-0 rounded-full bg-surface-2 px-3 py-1.5 text-xs text-muted">
                  {selected.status === 'SOLD' ? 'Vendida' : 'Reservada por otra persona'}
                </span>
              )}
            </section>
          )}

          <Summary
            className="hidden lg:block"
            mine={mine}
            zonesById={zonesById}
            total={total}
            holdUntil={holdUntil}
            busy={busy}
            onRelease={release}
            onCheckout={checkout}
            onExpire={load}
          />
        </div>
      </div>

      {/* Barra inferior en celulares */}
      {mine.length > 0 && (
        <div className="fixed inset-x-0 bottom-0 z-30 border-t border-border bg-background/95 p-4 backdrop-blur lg:hidden">
          <div className="mx-auto flex max-w-7xl items-center justify-between gap-3">
            <div className="text-sm">
              <p className="font-semibold">
                {mine.length} butaca{mine.length > 1 ? 's' : ''} · {money(total)}
              </p>
              <p className="text-muted">
                Reservadas por <Countdown until={holdUntil} onExpire={load} />
              </p>
            </div>
            <button className="btn-primary" disabled={busy} onClick={checkout}>
              Continuar al pago
            </button>
          </div>
        </div>
      )}

      {toast && (
        <div
          role="status"
          className={`fixed left-1/2 top-20 z-50 -translate-x-1/2 rounded-full px-5 py-2.5 text-sm font-medium shadow-lg ${
            toast.tone === 'error' ? 'bg-danger text-white' : toast.tone === 'success' ? 'bg-success text-white' : 'bg-foreground text-white'
          }`}
        >
          {toast.text}
        </div>
      )}
    </div>
    </>
  );
}

function Legend({ zones }) {
  const items = [
    ...zones.map((z) => [z.color, `${z.name} ${money(z.price)}`]),
    ['#f5a524', 'Tus butacas'],
    ['#f1e3bd', 'Reservada', 'HELD'],
    ['#e4e1e8', 'Vendida', 'SOLD'],
  ];
  return (
    <ul className="flex flex-wrap gap-x-4 gap-y-1.5 text-xs text-muted">
      {items.map(([color, label, status]) => (
        <li key={label} className="flex items-center gap-1.5">
          <svg viewBox="-0.25 -0.25 0.5 0.5" className="size-3.5" aria-hidden>
            <rect x={-0.21} y={-0.21} width={0.42} height={0.42} rx={0.1} fill={color} />
            <SeatMark status={status} />
          </svg>
          {label}
        </li>
      ))}
    </ul>
  );
}

function Summary({ className, mine, zonesById, total, holdUntil, busy, onRelease, onCheckout, onExpire }) {
  return (
    <section className={`card p-4 ${className}`}>
      <div className="flex items-center justify-between">
        <h2 className="font-bold">Tus butacas</h2>
        {holdUntil && (
          <p className="text-sm text-muted">
            Reservadas por <Countdown until={holdUntil} onExpire={onExpire} />
          </p>
        )}
      </div>
      {mine.length === 0 ? (
        <p className="mt-2 text-sm text-muted">Aún no reservaste ninguna. Puedes elegir hasta 6.</p>
      ) : (
        <>
          <ul className="mt-3 divide-y divide-border text-sm">
            {mine.map((s) => (
              <li key={s.id} className="flex items-center justify-between py-2">
                <span className="flex items-center gap-2">
                  <span className="size-2.5 rounded-full" style={{ background: zonesById[s.zoneId].color }} />
                  Fila {s.row} · Butaca {s.number}
                </span>
                <span className="flex items-center gap-3">
                  {money(zonesById[s.zoneId].price)}
                  <button
                    className="grid size-9 place-items-center rounded-full text-muted transition-colors duration-150 hover:bg-danger/10 hover:text-danger"
                    onClick={() => onRelease(s.id)}
                    aria-label={`Soltar fila ${s.row} butaca ${s.number}`}
                  >
                    <X className="size-4" aria-hidden />
                  </button>
                </span>
              </li>
            ))}
          </ul>
          <div className="mt-3 flex items-center justify-between border-t border-border pt-3">
            <span className="text-muted">Total</span>
            <span className="text-lg font-semibold">{money(total)}</span>
          </div>
          <button className="btn-primary mt-4 w-full" disabled={busy} onClick={onCheckout}>
            Continuar al pago
          </button>
        </>
      )}
    </section>
  );
}
