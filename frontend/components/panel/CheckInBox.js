'use client';

import { useState } from 'react';
import { api } from '@/lib/api';

export default function CheckInBox({ onDone }) {
  const [code, setCode] = useState('');
  const [result, setResult] = useState(null);
  const [busy, setBusy] = useState(false);

  async function submit(e) {
    e.preventDefault();
    if (!code.trim()) return;
    setBusy(true);
    try {
      const { ticket } = await api(`/organizer/tickets/${encodeURIComponent(code.trim().toUpperCase())}/check-in`, { method: 'POST' });
      setResult({ ok: true, title: `✓ Bienvenido/a, ${ticket.holder}`, text: ticket.seat });
      setCode('');
      onDone?.();
    } catch (err) {
      setResult({ ok: false, title: '✕ ' + err.message, text: code.toUpperCase() });
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="card p-5">
      <h2 className="font-semibold">Validar entrada en la puerta</h2>
      <p className="text-sm text-muted">Escribe o escanea el código del QR (ej. PLT-XXXXXXXXXX).</p>
      <form onSubmit={submit} className="mt-3 flex gap-2">
        <input className="input font-mono uppercase" value={code} onChange={(e) => setCode(e.target.value)} placeholder="PLT-" autoCapitalize="characters" />
        <button className="btn-primary shrink-0" disabled={busy}>
          Validar
        </button>
      </form>
      {result && (
        <div className={`mt-3 rounded-xl p-3 text-sm ${result.ok ? 'bg-success/10 text-success' : 'bg-danger/10 text-danger'}`} role="status">
          <p className="font-semibold">{result.title}</p>
          <p className="opacity-80">{result.text}</p>
        </div>
      )}
    </section>
  );
}
