'use client';

import { ScanLine, X } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { api } from '@/lib/api';

const ROLES = [
  ['BUYER', 'Comprador'],
  ['ORGANIZER', 'Organizador'],
  ['STAFF', 'Personal de puerta'],
  ['ADMIN', 'Admin'],
];

export default function RoleSelect({ userId, userName, role, organizerName, organizers = [], disabled }) {
  const router = useRouter();
  const [value, setValue] = useState(role);
  const [state, setState] = useState(null);
  const [asking, setAsking] = useState(false); // modal para elegir organizador

  async function save(next, organizerId = null) {
    const prev = value;
    setValue(next);
    setState('saving');
    try {
      await api(`/admin/users/${userId}/role`, { method: 'PATCH', body: { role: next, organizerId } });
      setState('ok');
      setTimeout(() => setState(null), 1500);
      router.refresh(); // actualiza "de <organizador>" en la tabla
    } catch (err) {
      setValue(prev);
      setState(null);
      alert(err.details?.[0]?.message ?? err.message);
    }
  }

  function change(e) {
    const next = e.target.value;
    // Personal de puerta necesita saber para qué organizador trabaja: se pregunta en un modal.
    if (next === 'STAFF') setAsking(true);
    else save(next);
  }

  return (
    <span className="flex flex-col gap-0.5">
      <span className="flex items-center gap-2">
        <select
          value={value}
          onChange={change}
          disabled={disabled || state === 'saving'}
          className="rounded-lg border border-border bg-surface px-2 py-1.5 text-sm disabled:opacity-50"
          aria-label={`Rol de ${userName ?? 'el usuario'}`}
        >
          {ROLES.map(([v, l]) => (
            <option key={v} value={v}>
              {l}
            </option>
          ))}
        </select>
        {state === 'ok' && <span className="text-xs text-success">✓</span>}
        {disabled && <span className="text-xs text-muted">(tú)</span>}
      </span>
      {value === 'STAFF' && organizerName && (
        <button type="button" onClick={() => setAsking(true)} className="w-fit text-left text-xs text-muted underline-offset-2 hover:text-foreground hover:underline">
          de {organizerName} · cambiar
        </button>
      )}

      {asking && (
        <OrganizerModal
          userName={userName}
          organizers={organizers.filter((o) => o.id !== userId)}
          onCancel={() => setAsking(false)}
          onConfirm={(organizerId) => {
            setAsking(false);
            save('STAFF', organizerId);
          }}
        />
      )}
    </span>
  );
}

function OrganizerModal({ userName, organizers, onCancel, onConfirm }) {
  const [organizerId, setOrganizerId] = useState('');
  const first = useRef(null);

  useEffect(() => {
    first.current?.focus();
    const onKey = (e) => e.key === 'Escape' && onCancel();
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [onCancel]);

  // Portal al <body>: la tabla tiene scroll horizontal y no debe recortar el modal.
  return createPortal(
    <div className="fixed inset-0 z-50 grid place-items-center bg-night/50 p-4 backdrop-blur-sm" onMouseDown={(e) => e.target === e.currentTarget && onCancel()}>
      <form
        role="dialog"
        aria-modal="true"
        aria-labelledby="staff-modal-title"
        className="w-full max-w-md rounded-2xl bg-surface p-6 text-left shadow-2xl [animation:modal-in_180ms_cubic-bezier(0.23,1,0.32,1)]"
        onSubmit={(e) => {
          e.preventDefault();
          if (organizerId) onConfirm(organizerId);
        }}
      >
        <div className="flex items-start justify-between gap-4">
          <span className="grid size-11 place-items-center rounded-xl bg-emerald-500/10 text-emerald-700">
            <ScanLine className="size-5" aria-hidden />
          </span>
          <button type="button" onClick={onCancel} className="grid size-9 place-items-center rounded-full text-muted hover:bg-surface-2" aria-label="Cerrar">
            <X className="size-4" />
          </button>
        </div>
        <h2 id="staff-modal-title" className="mt-4 text-xl font-extrabold">
          Personal de puerta
        </h2>
        <p className="mt-1 text-sm text-muted">
          {userName ? <b className="text-foreground">{userName}</b> : 'Esta cuenta'} solo podrá validar entradas de los eventos del organizador que elijas. No verá ventas ni
          ingresos.
        </p>
        <label className="mt-5 grid gap-1.5 text-sm font-medium">
          Trabaja para
          <select ref={first} className="input" value={organizerId} onChange={(e) => setOrganizerId(e.target.value)} required>
            <option value="">Elige un organizador…</option>
            {organizers.map((o) => (
              <option key={o.id} value={o.id}>
                {o.name}
              </option>
            ))}
          </select>
        </label>
        <div className="mt-6 flex justify-end gap-2">
          <button type="button" className="btn-ghost" onClick={onCancel}>
            Cancelar
          </button>
          <button className="btn-primary" disabled={!organizerId}>
            Asignar
          </button>
        </div>
      </form>
    </div>,
    document.body
  );
}
