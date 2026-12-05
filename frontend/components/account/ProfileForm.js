'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { Loader2, Lock, Mail, Undo2, UserRound } from 'lucide-react';
import { api } from '@/lib/api';
import Feedback from './Feedback';

const MAX = 80;

export default function ProfileForm({ user, name, onNameChange, onSaved }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState(null);

  const trimmed = name.trim();
  const dirty = trimmed !== user.name;
  const tooShort = trimmed.length > 0 && trimmed.length < 2;

  async function save(e) {
    e.preventDefault();
    setBusy(true);
    setMsg(null);
    try {
      const { user: updated } = await api('/auth/me', { method: 'PATCH', body: { name: trimmed } });
      onSaved(updated);
      window.dispatchEvent(new CustomEvent('platea:user-updated', { detail: updated })); // actualiza el menú
      setMsg({ ok: true, text: '¡Listo! Tu nombre se actualizó' });
      router.refresh();
    } catch (err) {
      setMsg({ ok: false, text: err.details?.[0]?.message ?? err.message });
    } finally {
      setBusy(false);
    }
  }

  return (
    <form onSubmit={save} className="card space-y-5 p-6 sm:p-8">
      <div>
        <h2 className="text-lg font-bold">Datos del perfil</h2>
        <p className="text-sm text-muted">Así aparece tu nombre en Platea.</p>
      </div>

      <div>
        <div className="mb-1.5 flex items-center justify-between">
          <label htmlFor="perfil-nombre" className="text-sm font-medium">Nombre</label>
          <span className={`text-xs tabular-nums ${trimmed.length > MAX - 10 ? 'text-danger' : 'text-muted'}`}>
            {trimmed.length}/{MAX}
          </span>
        </div>
        <div className="relative">
          <UserRound className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted" aria-hidden />
          <input
            id="perfil-nombre"
            className="input pl-10"
            value={name}
            maxLength={MAX}
            autoComplete="name"
            onChange={(e) => onNameChange(e.target.value)}
            aria-invalid={tooShort}
            aria-describedby="perfil-nombre-ayuda"
          />
        </div>
        <p id="perfil-nombre-ayuda" className={`mt-1.5 text-xs ${tooShort ? 'text-danger' : 'text-muted'}`}>
          {tooShort ? 'Escribe al menos 2 caracteres' : 'Mira cómo cambia tu avatar mientras escribes ✨'}
        </p>
      </div>

      <div>
        <label htmlFor="perfil-correo" className="mb-1.5 block text-sm font-medium">Correo</label>
        <div className="relative">
          <Mail className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted" aria-hidden />
          <input id="perfil-correo" className="input bg-surface-2 pl-10 pr-10 text-muted" value={user.email} disabled />
          <Lock className="pointer-events-none absolute right-3.5 top-1/2 size-4 -translate-y-1/2 text-muted" aria-hidden />
        </div>
        <p className="mt-1.5 text-xs text-muted">Es tu usuario para iniciar sesión, por eso no se puede cambiar.</p>
      </div>

      <div className="flex flex-wrap items-center gap-3 pt-1">
        <button className="btn-primary min-w-40" disabled={busy || !dirty || trimmed.length < 2}>
          {busy ? <Loader2 className="size-4 animate-spin" aria-hidden /> : null}
          {busy ? 'Guardando…' : 'Guardar cambios'}
        </button>
        {dirty && !busy && (
          <button type="button" className="btn-ghost" onClick={() => onNameChange(user.name)}>
            <Undo2 className="size-4" aria-hidden /> Descartar
          </button>
        )}
      </div>
      <Feedback msg={msg} />
    </form>
  );
}
