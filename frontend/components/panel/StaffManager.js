'use client';

import { ScanLine, Trash2, UserPlus } from 'lucide-react';
import { useEffect, useState } from 'react';
import { api } from '@/lib/api';
import { dateShort } from '@/lib/format';

const EMPTY = { name: '', email: '', password: '' };

export default function StaffManager() {
  const [staff, setStaff] = useState(null);
  const [form, setForm] = useState(EMPTY);
  const [error, setError] = useState(null);
  const [busy, setBusy] = useState(false);

  const load = () => api('/organizer/staff').then((d) => setStaff(d.staff)).catch((e) => setError(e.message));
  useEffect(() => {
    load();
  }, []);

  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));

  async function create(e) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    try {
      await api('/organizer/staff', { method: 'POST', body: form });
      setForm(EMPTY);
      await load();
    } catch (err) {
      setError(err.details?.[0]?.message ?? err.message);
    } finally {
      setBusy(false);
    }
  }

  async function remove(member) {
    if (!confirm(`¿Quitar el acceso de ${member.name}?`)) return;
    await api(`/organizer/staff/${member.id}`, { method: 'DELETE' }).catch((err) => setError(err.message));
    await load();
  }

  return (
    <div className="mt-8 grid gap-6">
      <form onSubmit={create} className="card grid gap-4 p-5 sm:grid-cols-3">
        <h2 className="flex items-center gap-2 font-bold sm:col-span-3">
          <UserPlus className="size-5 text-primary" aria-hidden /> Agregar persona
        </h2>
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
        {error && (
          <p className="text-sm text-danger sm:col-span-3" role="alert">
            {error}
          </p>
        )}
        <div className="sm:col-span-3">
          <button className="btn-primary" disabled={busy}>
            {busy ? 'Creando…' : 'Crear acceso'}
          </button>
        </div>
      </form>

      <section className="card overflow-hidden">
        <h2 className="border-b border-border px-5 py-4 font-bold">Con acceso a la puerta</h2>
        {staff === null ? (
          <p className="px-5 py-6 text-sm text-muted">Cargando…</p>
        ) : staff.length === 0 ? (
          <p className="px-5 py-6 text-sm text-muted">Aún no agregaste a nadie.</p>
        ) : (
          <ul className="divide-y divide-border">
            {staff.map((m) => (
              <li key={m.id} className="flex items-center gap-4 px-5 py-4">
                <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-emerald-500/10 text-emerald-700">
                  <ScanLine className="size-5" aria-hidden />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="truncate font-semibold">{m.name}</p>
                  <p className="truncate text-sm text-muted">
                    {m.email} · desde {dateShort(m.createdAt)}
                  </p>
                </div>
                <button onClick={() => remove(m)} className="grid size-10 place-items-center rounded-full text-muted transition hover:bg-danger/10 hover:text-danger" aria-label={`Quitar a ${m.name}`}>
                  <Trash2 className="size-4" />
                </button>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
