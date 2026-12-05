'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { Check, Eye, EyeOff, KeyRound, Loader2, LogOut, ShieldCheck, X } from 'lucide-react';
import { motion } from 'motion/react';
import { api } from '@/lib/api';
import Feedback from './Feedback';

// La API solo exige 8 caracteres; lo demás se recomienda para una contraseña fuerte.
const RULES = [
  { id: 'len', label: 'Al menos 8 caracteres', test: (p) => p.length >= 8, required: true },
  { id: 'case', label: 'Mayúsculas y minúsculas', test: (p) => /[a-z]/.test(p) && /[A-Z]/.test(p) },
  { id: 'num', label: 'Un número', test: (p) => /\d/.test(p) },
  { id: 'sym', label: 'Un símbolo (!, #, @…)', test: (p) => /[^A-Za-z0-9]/.test(p) },
];

const STRENGTH = [
  { label: 'Muy débil', color: 'bg-danger', text: 'text-danger' },
  { label: 'Débil', color: 'bg-danger', text: 'text-danger' },
  { label: 'Regular', color: 'bg-accent', text: 'text-[#b7791f]' },
  { label: 'Buena', color: 'bg-emerald-400', text: 'text-success' },
  { label: 'Excelente', color: 'bg-success', text: 'text-success' },
];

const EMPTY = { currentPassword: '', newPassword: '', confirm: '' };

export default function SecurityForm() {
  const router = useRouter();
  const [pw, setPw] = useState(EMPTY);
  const [busy, setBusy] = useState(null);
  const [msg, setMsg] = useState(null);

  const passed = RULES.filter((r) => r.test(pw.newPassword));
  const score = pw.newPassword ? passed.length : 0;
  const strength = STRENGTH[score];
  const matches = pw.confirm.length > 0 && pw.confirm === pw.newPassword;
  const canSubmit = pw.currentPassword && pw.newPassword.length >= 8 && matches && busy !== 'pw';

  const set = (key) => (e) => setPw((p) => ({ ...p, [key]: e.target.value }));

  async function submit(e) {
    e.preventDefault();
    setBusy('pw');
    setMsg(null);
    try {
      await api('/auth/password', { method: 'POST', body: { currentPassword: pw.currentPassword, newPassword: pw.newPassword } });
      setPw(EMPTY);
      setMsg({ ok: true, text: 'Contraseña actualizada. Úsala la próxima vez que ingreses.' });
    } catch (err) {
      setMsg({ ok: false, text: err.details?.[0]?.message ?? err.message });
    } finally {
      setBusy(null);
    }
  }

  async function logout() {
    setBusy('logout');
    await api('/auth/logout', { method: 'POST' }).catch(() => null);
    router.push('/');
    router.refresh();
  }

  return (
    <div className="space-y-6">
      <form onSubmit={submit} className="card space-y-5 p-6 sm:p-8">
        <div className="flex items-start gap-3">
          <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-primary/10 text-primary">
            <KeyRound className="size-5" aria-hidden />
          </span>
          <div>
            <h2 className="text-lg font-bold">Cambiar contraseña</h2>
            <p className="text-sm text-muted">Te pediremos la actual para confirmar que eres tú.</p>
          </div>
        </div>

        <PasswordField id="pw-actual" label="Contraseña actual" value={pw.currentPassword} onChange={set('currentPassword')} autoComplete="current-password" />

        <div>
          <PasswordField id="pw-nueva" label="Nueva contraseña" value={pw.newPassword} onChange={set('newPassword')} autoComplete="new-password" />
          {pw.newPassword && (
            <div className="mt-3">
              <div className="flex gap-1.5" aria-hidden>
                {[1, 2, 3, 4].map((i) => (
                  <div key={i} className="h-1.5 flex-1 overflow-hidden rounded-full bg-surface-2">
                    <motion.div
                      className={`h-full ${strength.color}`}
                      initial={false}
                      animate={{ width: score >= i ? '100%' : '0%' }}
                      transition={{ duration: 0.3 }}
                    />
                  </div>
                ))}
              </div>
              <p className={`mt-1.5 text-xs font-semibold ${strength.text}`} aria-live="polite">Seguridad: {strength.label}</p>
            </div>
          )}
          <ul className="mt-3 grid gap-1.5 sm:grid-cols-2">
            {RULES.map((r) => {
              const ok = r.test(pw.newPassword);
              return (
                <li key={r.id} className={`flex items-center gap-2 text-xs ${ok ? 'text-success' : 'text-muted'}`}>
                  <span className={`grid size-4 place-items-center rounded-full ${ok ? 'bg-success text-white' : 'bg-surface-2'}`}>
                    {ok && <Check className="size-3" aria-hidden />}
                  </span>
                  {r.label}
                  {r.required ? '' : <span className="text-muted/70">(recomendado)</span>}
                </li>
              );
            })}
          </ul>
        </div>

        <div>
          <PasswordField id="pw-confirmar" label="Repite la nueva contraseña" value={pw.confirm} onChange={set('confirm')} autoComplete="new-password" />
          {pw.confirm && (
            <p className={`mt-1.5 flex items-center gap-1.5 text-xs font-medium ${matches ? 'text-success' : 'text-danger'}`}>
              {matches ? <Check className="size-3.5" aria-hidden /> : <X className="size-3.5" aria-hidden />}
              {matches ? 'Las contraseñas coinciden' : 'Las contraseñas no coinciden'}
            </p>
          )}
        </div>

        <button className="btn-primary min-w-48" disabled={!canSubmit}>
          {busy === 'pw' ? <Loader2 className="size-4 animate-spin" aria-hidden /> : <ShieldCheck className="size-4" aria-hidden />}
          {busy === 'pw' ? 'Actualizando…' : 'Actualizar contraseña'}
        </button>
        <Feedback msg={msg} />
      </form>

      <section className="card flex flex-col gap-4 p-6 sm:flex-row sm:items-center sm:justify-between sm:p-8">
        <div>
          <h2 className="text-lg font-bold">Sesión</h2>
          <p className="text-sm text-muted">Tu sesión vive en una cookie protegida (httpOnly) que el navegador no deja leer a ningún script.</p>
        </div>
        <button type="button" onClick={logout} disabled={busy === 'logout'} className="btn-ghost shrink-0 text-danger hover:border-danger/50">
          {busy === 'logout' ? <Loader2 className="size-4 animate-spin" aria-hidden /> : <LogOut className="size-4" aria-hidden />}
          Cerrar sesión
        </button>
      </section>
    </div>
  );
}

function PasswordField({ id, label, value, onChange, autoComplete }) {
  const [visible, setVisible] = useState(false);
  return (
    <div>
      <label htmlFor={id} className="mb-1.5 block text-sm font-medium">{label}</label>
      <div className="relative">
        <input
          id={id}
          className="input pr-12"
          type={visible ? 'text' : 'password'}
          value={value}
          onChange={onChange}
          autoComplete={autoComplete}
        />
        <button
          type="button"
          onClick={() => setVisible((v) => !v)}
          className="absolute right-2 top-1/2 grid size-8 -translate-y-1/2 place-items-center rounded-full text-muted transition hover:bg-surface-2 hover:text-foreground"
          aria-label={visible ? `Ocultar ${label.toLowerCase()}` : `Mostrar ${label.toLowerCase()}`}
          aria-pressed={visible}
        >
          {visible ? <EyeOff className="size-4" aria-hidden /> : <Eye className="size-4" aria-hidden />}
        </button>
      </div>
    </div>
  );
}
