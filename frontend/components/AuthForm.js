'use client';

import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  AlertCircle, ArrowRight, Armchair, Eye, EyeOff, Loader2, Lock, Mail, ShieldCheck, Sparkles, Ticket, UserRound, Users,
} from 'lucide-react';
import { api } from '@/lib/api';
import Curtain, { rememberWelcome } from '@/components/Curtain';

const EASE = [0.22, 1, 0.36, 1];

const COPY = {
  login: {
    kicker: 'Bienvenido de vuelta',
    title: 'Inicia sesión',
    subtitle: 'Ingresa para reservar tus butacas y ver tus entradas.',
    submit: 'Ingresar',
    switchText: '¿Aún no tienes cuenta?',
    switchLink: 'Crea una gratis',
    switchHref: '/registro',
  },
  register: {
    kicker: 'Únete a Platea',
    title: 'Crea tu cuenta',
    subtitle: 'Elige tu butaca viendo el escenario desde ahí.',
    submit: 'Crear cuenta',
    switchText: '¿Ya tienes cuenta?',
    switchLink: 'Inicia sesión',
    switchHref: '/login',
  },
};

const ROLES = [
  { value: 'BUYER', label: 'Comprar entradas', hint: 'Elige butacas y paga en línea', icon: Ticket },
  { value: 'ORGANIZER', label: 'Organizar eventos', hint: 'Publica funciones y vende', icon: Users },
];

export default function AuthForm({ mode }) {
  const isRegister = mode === 'register';
  const copy = COPY[mode];
  const router = useRouter();
  const params = useSearchParams();
  const [form, setForm] = useState({ name: '', email: '', password: '', role: 'BUYER' });
  const [error, setError] = useState(null);
  const [fieldErrors, setFieldErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [attempt, setAttempt] = useState(0); // cambia en cada error para animar el "temblor"
  const [welcome, setWelcome] = useState(null); // nombre para el telón de bienvenida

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
      const destination = safeNext || { BUYER: '/eventos', STAFF: '/validar' }[user.role] || '/panel';
      // Telón de bienvenida: se cierra aquí y se vuelve a abrir en la página de destino.
      const firstName = user.name.split(' ')[0];
      setWelcome(firstName);
      rememberWelcome(firstName);
      setTimeout(() => {
        router.push(destination);
        router.refresh();
      }, 1300);
    } catch (err) {
      setError(err.message);
      setAttempt((n) => n + 1);
      if (err.details) setFieldErrors(Object.fromEntries(err.details.map((d) => [d.field, d.message])));
      setLoading(false);
    }
  }

  const passwordOk = form.password.length >= 8;

  return (
    <div className="py-6 lg:py-0">
      {welcome && <Curtain mode="close" message={`¡Bienvenido, ${welcome}!`} sub="Preparando tu función" />}
        <div className="mx-auto w-full max-w-md">
          <div className="flex items-center gap-3">
            <span className="grid size-11 place-items-center rounded-2xl bg-gradient-to-br from-primary to-[#a21caf] text-white shadow-lg shadow-primary/30">
              <Armchair className="size-5" aria-hidden />
            </span>
            <p className="bg-gradient-to-r from-primary to-[#b45309] bg-clip-text text-xs font-bold uppercase tracking-[0.25em] text-transparent">{copy.kicker}</p>
          </div>
          <h1 className="mt-4 text-3xl font-extrabold sm:text-4xl">{copy.title}</h1>
          <p className="mt-2 text-muted">{copy.subtitle}</p>

          <div className="mt-8 rounded-[1.6rem] bg-gradient-to-br from-primary/50 via-border to-accent/60 p-px shadow-2xl shadow-primary/10">
          <motion.form
            key={attempt}
            onSubmit={onSubmit}
            noValidate
            animate={attempt ? { x: [0, -10, 10, -6, 6, 0] } : undefined}
            transition={{ duration: 0.45 }}
            className="relative space-y-5 overflow-hidden rounded-[calc(1.6rem-1px)] bg-surface/95 p-6 backdrop-blur-xl sm:p-8"
          >
            <div aria-hidden className="pointer-events-none absolute -right-16 -top-16 size-40 rounded-full bg-primary/10 blur-2xl" />
            <Stagger>
              {isRegister && (
                <Field id="auth-name" label="Nombre completo" icon={UserRound} error={fieldErrors.name}>
                  <input id="auth-name" className="input pl-11" value={form.name} onChange={set('name')} autoComplete="name" placeholder="Ej. Camila Rojas" required />
                </Field>
              )}

              <Field id="auth-email" label="Correo electrónico" icon={Mail} error={fieldErrors.email}>
                <input id="auth-email" className="input pl-11" type="email" value={form.email} onChange={set('email')} autoComplete="email" placeholder="tucorreo@ejemplo.com" required />
              </Field>

              <Field id="auth-password" label="Contraseña" icon={Lock} error={fieldErrors.password}>
                <input
                  id="auth-password"
                  className="input pl-11 pr-12"
                  type={showPassword ? 'text' : 'password'}
                  value={form.password}
                  onChange={set('password')}
                  autoComplete={isRegister ? 'new-password' : 'current-password'}
                  placeholder={isRegister ? 'Mínimo 8 caracteres' : '••••••••'}
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  className="absolute right-2 top-1/2 grid size-8 -translate-y-1/2 place-items-center rounded-full text-muted transition hover:bg-surface-2 hover:text-foreground"
                  aria-label={showPassword ? 'Ocultar contraseña' : 'Mostrar contraseña'}
                  aria-pressed={showPassword}
                >
                  {showPassword ? <EyeOff className="size-4" aria-hidden /> : <Eye className="size-4" aria-hidden />}
                </button>
              </Field>

              {isRegister && form.password && (
                <motion.p
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  className={`-mt-2 flex items-center gap-1.5 text-xs font-medium ${passwordOk ? 'text-success' : 'text-muted'}`}
                >
                  <ShieldCheck className="size-3.5" aria-hidden />
                  {passwordOk ? 'Contraseña válida' : `Faltan ${8 - form.password.length} caracteres`}
                </motion.p>
              )}

              {isRegister && (
                <fieldset>
                  <legend className="mb-2 text-sm font-medium">¿Qué quieres hacer en Platea?</legend>
                  <div className="grid gap-2 sm:grid-cols-2">
                    {ROLES.map(({ value, label, hint, icon: Icon }) => {
                      const active = form.role === value;
                      return (
                        <label
                          key={value}
                          className={`relative flex cursor-pointer items-start gap-3 rounded-2xl border p-3 transition has-[:focus-visible]:ring-4 has-[:focus-visible]:ring-primary/30 ${
                            active ? 'border-primary bg-primary/5 ring-4 ring-primary/10' : 'border-border hover:border-foreground/30'
                          }`}
                        >
                          <input type="radio" name="role" value={value} checked={active} onChange={set('role')} className="sr-only" />
                          <span className={`grid size-9 shrink-0 place-items-center rounded-xl transition ${active ? 'bg-primary text-white' : 'bg-surface-2 text-muted'}`}>
                            <Icon className="size-4" aria-hidden />
                          </span>
                          <span>
                            <span className={`block text-sm font-semibold ${active ? 'text-primary' : ''}`}>{label}</span>
                            <span className="block text-xs text-muted">{hint}</span>
                          </span>
                        </label>
                      );
                    })}
                  </div>
                </fieldset>
              )}
            </Stagger>

            <AnimatePresence>
              {error && (
                <motion.p
                  role="alert"
                  initial={{ opacity: 0, y: -6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  className="flex items-start gap-2 rounded-xl bg-danger/10 px-4 py-3 text-sm text-danger"
                >
                  <AlertCircle className="mt-0.5 size-4 shrink-0" aria-hidden /> {error}
                </motion.p>
              )}
            </AnimatePresence>

            <button className="btn-primary group w-full py-3 text-base shadow-lg shadow-primary/25" disabled={loading}>
              {loading ? (
                <>
                  <Loader2 className="size-5 animate-spin" aria-hidden /> Un momento…
                </>
              ) : (
                <>
                  {copy.submit}
                  <ArrowRight className="size-5 transition-transform group-hover:translate-x-1" aria-hidden />
                </>
              )}
            </button>

            <p className="flex items-center justify-center gap-1.5 text-xs text-muted">
              <Lock className="size-3.5" aria-hidden /> Conexión segura · tu sesión se guarda en una cookie protegida
            </p>
          </motion.form>
          </div>

          <p className="mt-6 text-center text-sm text-muted">
            {copy.switchText}{' '}
            <Link href={copy.switchHref} className="font-semibold text-primary hover:underline">
              {copy.switchLink}
            </Link>
          </p>
        </div>
    </div>
  );
}

function Stagger({ children }) {
  return (
    <motion.div
      className="space-y-5"
      initial="hidden"
      animate="show"
      variants={{ hidden: {}, show: { transition: { staggerChildren: 0.08, delayChildren: 0.3 } } }}
    >
      {[children].flat(2).filter(Boolean).map((child, i) => (
        <motion.div key={i} variants={{ hidden: { opacity: 0, y: 22, scale: 0.96 }, show: { opacity: 1, y: 0, scale: 1, transition: { type: 'spring', stiffness: 220, damping: 20 } } }}>
          {child}
        </motion.div>
      ))}
    </motion.div>
  );
}

function Field({ id, label, icon: Icon, error, children }) {
  return (
    <div>
      <label htmlFor={id} className="mb-1.5 block text-sm font-medium">{label}</label>
      <div className="relative">
        <Icon className="pointer-events-none absolute left-4 top-1/2 z-10 size-4 -translate-y-1/2 text-muted" aria-hidden />
        {children}
      </div>
      {error && <p className="mt-1.5 text-xs font-medium text-danger">{error}</p>}
    </div>
  );
}

// Panel del escenario con reflectores y butacas que se encienden (lo usa el layout de (auth)).
export function Showcase({ isRegister }) {
  const rows = [10, 12, 14, 14, 16];
  // Cuenta los cambios login ↔ registro para disparar los efectos solo al cambiar (no al cargar)
  const [switches, setSwitches] = useState(0);
  const prev = useRef(isRegister);
  useEffect(() => {
    if (prev.current !== isRegister) {
      prev.current = isRegister;
      setSwitches((n) => n + 1);
    }
  }, [isRegister]);

  const title = isRegister ? 'Tu próxima función empieza aquí.' : 'La función está por empezar.';
  const dir = isRegister ? 1 : -1; // hacia dónde va el barrido

  return (
    <aside className="relative flex h-full flex-col justify-between overflow-hidden rounded-[2rem] bg-gradient-to-br from-night via-[#2b0f33] to-[#5a0f2e] p-10 text-white shadow-2xl shadow-primary/20">
      <div aria-hidden className="pointer-events-none absolute inset-0">
        <div className="spotlight-sweep absolute -top-24 left-[15%] h-[28rem] w-60 origin-top rounded-full bg-gradient-to-b from-primary/60 to-transparent blur-2xl" />
        <div className="spotlight-sweep-alt absolute -top-24 right-[10%] h-[28rem] w-52 origin-top rounded-full bg-gradient-to-b from-accent/45 to-transparent blur-2xl" />
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_1px_1px,rgba(255,255,255,0.06)_1px,transparent_0)] [background-size:22px_22px]" />
      </div>

      {/* Barrido de luz al cambiar de página */}
      {switches > 0 && (
        <motion.div
          key={`sweep-${switches}`}
          aria-hidden
          className="pointer-events-none absolute inset-y-0 z-20 w-[70%] -skew-x-12 bg-gradient-to-r from-transparent via-primary/70 to-accent/60 mix-blend-screen blur-xl"
          initial={{ x: dir > 0 ? '-120%' : '200%', opacity: 1 }}
          animate={{ x: dir > 0 ? '200%' : '-120%', opacity: [1, 1, 0] }}
          transition={{ duration: 1.1, ease: EASE }}
        />
      )}

      <div className="relative">
        <span className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1 text-xs font-semibold backdrop-blur-sm">
          <Sparkles className="size-3.5 text-accent" aria-hidden /> Entradas con vista 3D
        </span>
        <AnimatePresence mode="wait" initial={false}>
          <motion.h2
            key={title}
            className="mt-5 max-w-sm text-4xl font-extrabold leading-tight"
            exit={{ opacity: 0, y: -14, filter: 'blur(6px)', transition: { duration: 0.25 } }}
          >
            {title.split(' ').map((word, i) => (
              <motion.span
                key={i}
                className="mr-[0.25em] inline-block"
                initial={switches > 0 ? { opacity: 0, y: 28, rotateX: -60, filter: 'blur(6px)' } : false}
                animate={{ opacity: 1, y: 0, rotateX: 0, filter: 'blur(0px)' }}
                transition={{ type: 'spring', stiffness: 160, damping: 16, delay: 0.25 + i * 0.07 }}
              >
                {word === 'aquí.' || word === 'empezar.' ? (
                  <span className="bg-gradient-to-r from-accent-strong to-primary bg-clip-text text-transparent">{word}</span>
                ) : (
                  word
                )}
              </motion.span>
            ))}
          </motion.h2>
        </AnimatePresence>
        <p className="mt-3 max-w-sm text-white/70">
          Toca una butaca y mira el escenario desde ese asiento antes de pagar. Sin sorpresas.
        </p>
      </div>

      {/* Escenario y butacas animadas */}
      <div className="relative my-8 [perspective:900px]" aria-hidden>
        <motion.div
          className="absolute -right-4 top-12 z-10"
          animate={{ y: [0, -10, 0], rotate: [6, 3, 6] }}
          transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}
        >
          <motion.div
            key={`ticket-${isRegister}`}
            initial={switches > 0 ? { rotateY: 180, scale: 0.7 } : false}
            animate={{ rotateY: 0, scale: 1 }}
            transition={{ type: 'spring', stiffness: 120, damping: 14, delay: 0.35 }}
            className={`rounded-2xl border p-3 shadow-2xl backdrop-blur-md ${isRegister ? 'border-accent/50 bg-accent/15' : 'border-white/20 bg-white/10'}`}
          >
            <div className="flex items-center gap-2.5">
              <span className={`grid size-9 place-items-center rounded-xl ${isRegister ? 'bg-accent text-night' : 'bg-primary'}`}>
                {isRegister ? <Sparkles className="size-4" /> : <Ticket className="size-4" />}
              </span>
              <div className="text-left">
                <p className="text-xs font-bold">{isRegister ? '¡Bienvenido!' : 'Fila D · Butaca 5'}</p>
                <p className="text-xs text-white/70">{isRegister ? 'Tu primera entrada' : 'Delantera · S/ 95'}</p>
              </div>
            </div>
            <div className="mt-2 grid grid-cols-8 gap-0.5">
              {Array.from({ length: 24 }).map((_, i) => (
                <span key={i} className={`size-1.5 rounded-[1px] ${(i * 7) % 3 ? 'bg-white/80' : 'bg-white/10'}`} />
              ))}
            </div>
          </motion.div>

          {/* Chispas que salen de la entrada */}
          {switches > 0 &&
            Array.from({ length: 10 }).map((_, i) => {
              const angle = (i / 10) * Math.PI * 2;
              return (
                <motion.span
                  key={`spark-${switches}-${i}`}
                  className={`absolute left-1/2 top-1/2 size-1.5 rounded-full ${i % 2 ? 'bg-accent' : 'bg-primary'}`}
                  initial={{ x: 0, y: 0, opacity: 1, scale: 1 }}
                  animate={{ x: Math.cos(angle) * 90, y: Math.sin(angle) * 70, opacity: 0, scale: 0.2 }}
                  transition={{ duration: 0.9, ease: 'easeOut', delay: 0.45 }}
                />
              );
            })}
        </motion.div>

        <div className="mx-auto mb-6 h-3 w-2/3 rounded-full bg-gradient-to-r from-transparent via-accent to-transparent opacity-80 blur-[1px]" />
        <p className="mb-5 text-center text-xs font-semibold uppercase tracking-[0.4em] text-white/50">Escenario</p>
        <div className="space-y-2">
          {rows.map((count, r) => (
            <div key={r} className="flex justify-center gap-1.5">
              {Array.from({ length: count }).map((_, s) => {
                const offset = (16 - count) / 2; // alinea la ola por columna
                const col = isRegister ? s + offset : count - 1 - s + offset;
                return (
                  <span key={s} className="relative size-4">
                    <motion.span
                      className="absolute inset-0 rounded-[6px] bg-white/15"
                      animate={{ backgroundColor: ['rgba(255,255,255,0.15)', 'rgba(224,36,94,0.95)', 'rgba(255,255,255,0.15)'] }}
                      transition={{ duration: 2.4, repeat: Infinity, delay: ((r * 7 + s * 13) % 23) * 0.35, repeatDelay: 4 }}
                    />
                    {/* Ola de luz al cambiar de página */}
                    {switches > 0 && (
                      <motion.span
                        key={`wave-${switches}`}
                        className="absolute inset-0 rounded-[6px] bg-accent-strong shadow-[0_0_10px_rgba(255,205,107,0.9)]"
                        initial={{ opacity: 0, scale: 0.6 }}
                        animate={{ opacity: [0, 1, 0], scale: [0.6, 1.25, 1] }}
                        transition={{ duration: 0.7, delay: 0.2 + col * 0.045 + r * 0.03 }}
                      />
                    )}
                  </span>
                );
              })}
            </div>
          ))}
        </div>
      </div>

      <ul className="relative grid gap-3 text-sm">
        {[
          [Armchair, 'Butaca reservada 5 minutos: nadie más puede tomarla'],
          [Ticket, 'Entrada digital con QR al instante'],
          [ShieldCheck, 'Pago protegido y sesión segura'],
        ].map(([Icon, text], i) => (
          <motion.li
            key={text}
            initial={{ opacity: 0, x: -12 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.4 + i * 0.1, duration: 0.5, ease: EASE }}
            className="flex items-center gap-3 text-white/85"
          >
            <span className="grid size-8 place-items-center rounded-lg bg-white/10">
              <Icon className="size-4 text-accent" aria-hidden />
            </span>
            {text}
          </motion.li>
        ))}
      </ul>
    </aside>
  );
}
