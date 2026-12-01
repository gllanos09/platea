'use client';

import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { useState } from 'react';
import { api } from '@/lib/api';

export default function AuthForm({ mode }) {
  const isRegister = mode === 'register';
  const router = useRouter();
  const params = useSearchParams();
  const [form, setForm] = useState({ name: '', email: '', password: '', role: 'BUYER' });
  const [error, setError] = useState(null);
  const [fieldErrors, setFieldErrors] = useState({});
  const [loading, setLoading] = useState(false);

  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));

  async function onSubmit(e) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setFieldErrors({});
    try {
      const body = isRegister ? form : { email: form.email, password: form.password };
      const { user } = await api(isRegister ? '/auth/register' : '/auth/login', { method: 'POST', body });
      const next = params.get('next');
      // Solo rutas internas, para evitar redirecciones abiertas.
      const safeNext = next && next.startsWith('/') && !next.startsWith('//') ? next : null;
      router.push(safeNext || (user.role === 'BUYER' ? '/eventos' : '/panel'));
      router.refresh();
    } catch (err) {
      setError(err.message);
      if (err.details) setFieldErrors(Object.fromEntries(err.details.map((d) => [d.field, d.message])));
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="mx-auto flex min-h-[calc(100dvh-4rem)] max-w-md flex-col justify-center px-4 py-10">
      <h1 className="font-display text-4xl font-semibold">{isRegister ? 'Crea tu cuenta' : 'Bienvenido de vuelta'}</h1>
      <p className="mt-2 text-muted">
        {isRegister ? 'Elige tu butaca viendo el escenario desde ahí.' : 'Ingresa para reservar tus butacas.'}
      </p>

      <form onSubmit={onSubmit} className="card mt-8 space-y-4 p-6" noValidate>
        {isRegister && (
          <Field label="Nombre" error={fieldErrors.name}>
            <input className="input" value={form.name} onChange={set('name')} autoComplete="name" required />
          </Field>
        )}
        <Field label="Correo" error={fieldErrors.email}>
          <input className="input" type="email" value={form.email} onChange={set('email')} autoComplete="email" required />
        </Field>
        <Field label="Contraseña" error={fieldErrors.password}>
          <input
            className="input"
            type="password"
            value={form.password}
            onChange={set('password')}
            autoComplete={isRegister ? 'new-password' : 'current-password'}
            required
          />
        </Field>
        {isRegister && (
          <fieldset>
            <legend className="mb-2 text-sm text-muted">Quiero…</legend>
            <div className="grid grid-cols-2 gap-2">
              {[
                ['BUYER', 'Comprar entradas'],
                ['ORGANIZER', 'Organizar eventos'],
              ].map(([value, label]) => (
                <label
                  key={value}
                  className={`cursor-pointer rounded-xl border px-3 py-2.5 text-center text-sm transition ${
                    form.role === value ? 'border-primary bg-primary/10 text-primary' : 'border-border text-muted'
                  }`}
                >
                  <input type="radio" name="role" value={value} checked={form.role === value} onChange={set('role')} className="sr-only" />
                  {label}
                </label>
              ))}
            </div>
          </fieldset>
        )}

        {error && <p className="rounded-xl bg-danger/10 px-4 py-2.5 text-sm text-danger">{error}</p>}

        <button className="btn-primary w-full" disabled={loading}>
          {loading ? 'Un momento…' : isRegister ? 'Crear cuenta' : 'Ingresar'}
        </button>
      </form>

      <p className="mt-6 text-center text-sm text-muted">
        {isRegister ? '¿Ya tienes cuenta? ' : '¿Aún no tienes cuenta? '}
        <Link href={isRegister ? '/login' : '/registro'} className="font-semibold text-primary hover:underline">
          {isRegister ? 'Ingresa' : 'Regístrate'}
        </Link>
      </p>
    </div>
  );
}

function Field({ label, error, children }) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-sm text-muted">{label}</span>
      {children}
      {error && <span className="mt-1 block text-xs text-danger">{error}</span>}
    </label>
  );
}
