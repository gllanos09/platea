'use client';

import { useState } from 'react';
import { api } from '@/lib/api';

const ROLES = [
  ['BUYER', 'Comprador'],
  ['ORGANIZER', 'Organizador'],
  ['ADMIN', 'Admin'],
];

export default function RoleSelect({ userId, role, disabled }) {
  const [value, setValue] = useState(role);
  const [state, setState] = useState(null);

  async function change(e) {
    const next = e.target.value;
    const prev = value;
    setValue(next);
    setState('saving');
    try {
      await api(`/admin/users/${userId}/role`, { method: 'PATCH', body: { role: next } });
      setState('ok');
      setTimeout(() => setState(null), 1500);
    } catch (err) {
      setValue(prev);
      setState(null);
      alert(err.message);
    }
  }

  // El personal de puerta lo gestiona su organizador desde el panel, no el admin.
  if (role === 'STAFF') return <span className="text-sm text-muted">Personal de puerta</span>;

  return (
    <span className="flex items-center gap-2">
      <select
        value={value}
        onChange={change}
        disabled={disabled || state === 'saving'}
        className="rounded-lg border border-border bg-surface px-2 py-1.5 text-sm disabled:opacity-50"
        aria-label="Rol del usuario"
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
  );
}
