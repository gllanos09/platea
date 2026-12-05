'use client';

import { UserPlus, X } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { api } from '@/lib/api';

const ROLES = [
  ['BUYER', 'Comprador'],
  ['ORGANIZER', 'Organizador'],
  ['STAFF', 'Personal de puerta'],
  ['ADMIN', 'Admin'],
];
const EMPTY = { name: '', email: '', password: '', role: 'ORGANIZER', organizerId: '' };

// Alta manual de cuentas desde Administración (sin pasar por el registro público).
export default function AdminCreateUser({ organizers }) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState(EMPTY);
  const [error, setError] = useState(null);
  const [done, setDone] = useState(null);
  const [busy, setBusy] = useState(false);

  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));

  async function submit(e) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    try {
      const body = { ...form, organizerId: form.role === 'STAFF' ? form.organizerId : null };
      const { user } = await api('/admin/users', { method: 'POST', body });
      setDone(`Cuenta creada: ${user.name} (${user.email})`);
      setForm(EMPTY);
      router.refresh();
    } catch (err) {
      setError(err.details?.[0]?.message ?? err.message);
    } finally {
      setBusy(false);
    }
  }

  if (!open) {
    return (
      <div className="flex flex-wrap items-center gap-3">
        <button className="btn-primary" onClick={() => (setOpen(true), setDone(null))}>
          <UserPlus className="size-4" aria-hidden /> Agregar usuario
        </button>
        {done && <p className="text-sm text-success" role="status">{done}</p>}
      </div>
    );
  }

  return (
    <form onSubmit={submit} className="card grid gap-4 p-5 sm:grid-cols-2 lg:grid-cols-4">
      <div className="flex items-center justify-between sm:col-span-2 lg:col-span-4">
        <h2 className="flex items-center gap-2 font-bold">
          <UserPlus className="size-5 text-primary" aria-hidden /> Nuevo usuario
        </h2>
        <button type="button" onClick={() => setOpen(false)} className="grid size-9 place-items-center rounded-full text-muted hover:bg-surface-2" aria-label="Cerrar">
          <X className="size-4" />
        </button>
      </div>
      <label className="grid gap-1.5 text-sm font-medium">
        Nombre
        <input className="input" value={form.name} onChange={set('name')} required autoComplete="off" />
      </label>
      <label className="grid gap-1.5 text-sm font-medium">
        Correo
        <input className="input" type="email" value={form.email} onChange={set('email')} required autoComplete="off" />
      </label>
      <label className="grid gap-1.5 text-sm font-medium">
        Contraseña inicial
        <input className="input" type="password" minLength={8} value={form.password} onChange={set('password')} required autoComplete="new-password" />
      </label>
      <label className="grid gap-1.5 text-sm font-medium">
        Rol
        <select className="input" value={form.role} onChange={set('role')}>
          {ROLES.map(([v, l]) => (
            <option key={v} value={v}>
              {l}
            </option>
          ))}
        </select>
      </label>
      {form.role === 'STAFF' && (
        <label className="grid gap-1.5 text-sm font-medium sm:col-span-2">
          Trabaja para el organizador
          <select className="input" value={form.organizerId} onChange={set('organizerId')} required>
            <option value="">Elige un organizador…</option>
            {organizers.map((o) => (
              <option key={o.id} value={o.id}>
                {o.name}
              </option>
            ))}
          </select>
          <span className="text-xs font-normal text-muted">Solo podrá validar entradas de los eventos de este organizador.</span>
        </label>
      )}
      {error && (
        <p className="text-sm text-danger sm:col-span-2 lg:col-span-4" role="alert">
          {error}
        </p>
      )}
      <div className="sm:col-span-2 lg:col-span-4">
        <button className="btn-primary" disabled={busy}>
          {busy ? 'Creando…' : 'Crear cuenta'}
        </button>
      </div>
    </form>
  );
}
