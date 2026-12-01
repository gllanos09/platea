'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { Reveal } from '@/components/motion';
import { api } from '@/lib/api';
import { dateLong } from '@/lib/format';

const ROLE_LABEL = { ADMIN: 'Administrador', ORGANIZER: 'Organizador', BUYER: 'Comprador' };

export default function AccountSettings() {
  const router = useRouter();
  const [user, setUser] = useState(null);
  const [name, setName] = useState('');
  const [profileMsg, setProfileMsg] = useState(null);
  const [pw, setPw] = useState({ currentPassword: '', newPassword: '', confirm: '' });
  const [pwMsg, setPwMsg] = useState(null);
  const [busy, setBusy] = useState(null);

  useEffect(() => {
    api('/auth/me').then(({ user }) => {
      setUser(user);
      setName(user.name);
    });
  }, []);

  async function saveProfile(e) {
    e.preventDefault();
    setBusy('profile');
    setProfileMsg(null);
    try {
      const { user: u } = await api('/auth/me', { method: 'PATCH', body: { name } });
      setUser(u);
      setProfileMsg({ ok: true, text: 'Nombre actualizado' });
      router.refresh();
    } catch (err) {
      setProfileMsg({ ok: false, text: err.details?.[0]?.message ?? err.message });
    } finally {
      setBusy(null);
    }
  }

  async function changePassword(e) {
    e.preventDefault();
    setPwMsg(null);
    if (pw.newPassword !== pw.confirm) return setPwMsg({ ok: false, text: 'Las contraseñas nuevas no coinciden' });
    setBusy('pw');
    try {
      await api('/auth/password', { method: 'POST', body: { currentPassword: pw.currentPassword, newPassword: pw.newPassword } });
      setPw({ currentPassword: '', newPassword: '', confirm: '' });
      setPwMsg({ ok: true, text: 'Contraseña actualizada' });
    } catch (err) {
      setPwMsg({ ok: false, text: err.details?.[0]?.message ?? err.message });
    } finally {
      setBusy(null);
    }
  }

  async function logout() {
    await api('/auth/logout', { method: 'POST' });
    router.push('/');
    router.refresh();
  }

  if (!user) return <p className="p-10 text-center text-muted">Cargando…</p>;

  return (
    <div className="mx-auto max-w-3xl px-4 py-12">
      <Reveal>
        <h1 className="font-display text-4xl font-semibold">Mi cuenta</h1>
        <p className="mt-1 text-muted">
          {ROLE_LABEL[user.role]} · miembro desde el {dateLong(user.createdAt)}
        </p>
      </Reveal>

      <div className="mt-8 space-y-6">
        <Reveal delay={0.05}>
          <form onSubmit={saveProfile} className="card space-y-4 p-6">
            <h2 className="text-lg font-semibold">Perfil</h2>
            <label className="block">
              <span className="mb-1.5 block text-sm text-muted">Nombre</span>
              <input className="input" value={name} onChange={(e) => setName(e.target.value)} />
            </label>
            <label className="block">
              <span className="mb-1.5 block text-sm text-muted">Correo</span>
              <input className="input opacity-70" value={user.email} disabled />
            </label>
            <div className="flex items-center gap-3">
              <button className="btn-primary" disabled={busy === 'profile' || name.trim() === user.name}>
                Guardar cambios
              </button>
              {profileMsg && <Msg {...profileMsg} />}
            </div>
          </form>
        </Reveal>

        <Reveal delay={0.1}>
          <form onSubmit={changePassword} className="card space-y-4 p-6">
            <h2 className="text-lg font-semibold">Cambiar contraseña</h2>
            {[
              ['currentPassword', 'Contraseña actual', 'current-password'],
              ['newPassword', 'Nueva contraseña (mínimo 8 caracteres)', 'new-password'],
              ['confirm', 'Repite la nueva contraseña', 'new-password'],
            ].map(([k, label, ac]) => (
              <label key={k} className="block">
                <span className="mb-1.5 block text-sm text-muted">{label}</span>
                <input className="input" type="password" autoComplete={ac} value={pw[k]} onChange={(e) => setPw((p) => ({ ...p, [k]: e.target.value }))} />
              </label>
            ))}
            <div className="flex items-center gap-3">
              <button className="btn-primary" disabled={busy === 'pw' || !pw.currentPassword || !pw.newPassword}>
                Actualizar contraseña
              </button>
              {pwMsg && <Msg {...pwMsg} />}
            </div>
          </form>
        </Reveal>

        <Reveal delay={0.15}>
          <div className="card flex flex-wrap items-center justify-between gap-4 p-6">
            <div>
              <h2 className="text-lg font-semibold">Accesos rápidos</h2>
              <p className="text-sm text-muted">Tus entradas{user.role !== 'BUYER' ? ' y tu panel' : ''}.</p>
            </div>
            <div className="flex flex-wrap gap-2">
              <Link href="/mis-entradas" className="btn-ghost">
                Mis entradas
              </Link>
              {user.role !== 'BUYER' && (
                <Link href="/panel" className="btn-ghost">
                  Panel
                </Link>
              )}
              <button onClick={logout} className="btn-ghost !text-danger">
                Cerrar sesión
              </button>
            </div>
          </div>
        </Reveal>
      </div>
    </div>
  );
}

function Msg({ ok, text }) {
  return <span className={`text-sm ${ok ? 'text-success' : 'text-danger'}`}>{ok ? '✓ ' : ''}{text}</span>;
}
