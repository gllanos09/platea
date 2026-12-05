'use client';

import { CheckCircle2, Keyboard, ScanLine, XCircle } from 'lucide-react';
import { useRef, useState } from 'react';
import QrScanner from '@/components/panel/QrScanner';
import { api } from '@/lib/api';

const SHOW_RESULT_MS = 2500; // tiempo que se ve el resultado antes de escanear a la siguiente persona
const SAME_CODE_MS = 5000; // el mismo QR frente a la cámara no se vuelve a enviar enseguida

export default function CheckInBox({ onDone, initialMode = 'camera' }) {
  const [mode, setMode] = useState(initialMode);
  const [code, setCode] = useState('');
  const [result, setResult] = useState(null);
  const [busy, setBusy] = useState(false);
  const [hold, setHold] = useState(false); // pausa la cámara mientras se muestra el resultado
  const last = useRef({ code: null, at: 0 });

  async function validate(raw) {
    const value = raw.trim().toUpperCase();
    if (!value || busy) return;
    setBusy(true);
    setHold(true);
    try {
      const { ticket } = await api(`/checkin/${encodeURIComponent(value)}`, { method: 'POST' });
      setResult({ ok: true, title: `Bienvenido/a, ${ticket.holder}`, lines: [ticket.seat, ticket.event], code: ticket.code });
      navigator.vibrate?.(80);
      setCode('');
      onDone?.();
    } catch (err) {
      setResult({ ok: false, title: err.message, lines: [], code: value });
      navigator.vibrate?.([200, 100, 200]);
    } finally {
      setBusy(false);
      setTimeout(() => setHold(false), SHOW_RESULT_MS);
    }
  }

  function onScan(scanned) {
    const now = Date.now();
    if (scanned === last.current.code && now - last.current.at < SAME_CODE_MS) return;
    last.current = { code: scanned, at: now };
    validate(scanned);
  }

  return (
    <section className="card p-4 sm:p-5">
      <div className="grid grid-cols-2 gap-1 rounded-full bg-surface-2 p-1" role="tablist" aria-label="Forma de validar">
        {[
          ['camera', ScanLine, 'Escanear QR'],
          ['manual', Keyboard, 'Escribir código'],
        ].map(([key, Icon, label]) => (
          <button
            key={key}
            role="tab"
            aria-selected={mode === key}
            onClick={() => setMode(key)}
            className={`flex h-11 items-center justify-center gap-2 rounded-full text-sm font-semibold transition-colors ${mode === key ? 'bg-surface shadow-sm' : 'text-muted hover:text-foreground'}`}
          >
            <Icon className="size-4" aria-hidden /> {label}
          </button>
        ))}
      </div>

      <div className="mt-4">
        {mode === 'camera' ? (
          <>
            <div className="relative">
              <QrScanner onCode={onScan} paused={hold} />
              {/* En la puerta el resultado se ve encima de la cámara, en grande y a color. */}
              {(busy || (hold && result)) && (
                <div className="absolute inset-x-3 bottom-3">
                  {busy ? (
                    <p className="rounded-2xl bg-night/85 p-4 text-center font-semibold text-white" role="status">
                      Validando…
                    </p>
                  ) : (
                    <ResultCard result={result} solid />
                  )}
                </div>
              )}
            </div>
            <p className="mt-2 text-center text-sm text-muted">Apunta la cámara al QR de la entrada.</p>
          </>
        ) : (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              validate(code);
            }}
            className="flex gap-2"
          >
            <input
              className="input font-mono uppercase"
              value={code}
              onChange={(e) => setCode(e.target.value)}
              placeholder="PLT-XXXXXXXXXX"
              autoCapitalize="characters"
              autoComplete="off"
              aria-label="Código de la entrada"
              autoFocus
            />
            <button className="btn-primary shrink-0" disabled={busy}>
              Validar
            </button>
          </form>
        )}
      </div>

      {mode === 'manual' && busy && <p className="mt-4 text-center text-sm text-muted" role="status">Validando…</p>}
      {mode === 'manual' && result && !busy && (
        <div className="mt-4">
          <ResultCard result={result} />
        </div>
      )}
    </section>
  );
}

function ResultCard({ result, solid }) {
  const tone = solid
    ? result.ok
      ? 'bg-success text-white shadow-xl'
      : 'bg-danger text-white shadow-xl'
    : result.ok
      ? 'bg-success/10 text-success'
      : 'bg-danger/10 text-danger';
  return (
    <div className={`flex gap-3 rounded-2xl p-4 [animation:modal-in_180ms_cubic-bezier(0.23,1,0.32,1)] ${tone}`} role="status" aria-live="polite">
      {result.ok ? <CheckCircle2 className="size-8 shrink-0" aria-hidden /> : <XCircle className="size-8 shrink-0" aria-hidden />}
      <div className="min-w-0">
        <p className="text-lg font-bold leading-tight">{result.title}</p>
        {result.lines.map((l) => (
          <p key={l} className={`text-sm ${solid ? 'text-white/90' : 'text-foreground/80'}`}>
            {l}
          </p>
        ))}
        <p className="mt-1 font-mono text-xs opacity-75">{result.code}</p>
      </div>
    </div>
  );
}
