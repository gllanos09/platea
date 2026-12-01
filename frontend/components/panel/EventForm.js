'use client';

import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { api } from '@/lib/api';

export default function EventForm() {
  const router = useRouter();
  const [templates, setTemplates] = useState([]);
  const [form, setForm] = useState({
    title: '',
    description: '',
    venueName: '',
    venueTemplate: 'THEATER',
    startsAt: '',
    imageUrl: '',
    prices: {},
    publish: true,
  });
  const [errors, setErrors] = useState({});
  const [error, setError] = useState(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    api('/venue-templates').then((d) => setTemplates(d.templates));
  }, []);

  const template = templates.find((t) => t.key === form.venueTemplate);
  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.type === 'checkbox' ? e.target.checked : e.target.value }));
  const setPrice = (key) => (e) => setForm((f) => ({ ...f, prices: { ...f.prices, [key]: e.target.value } }));

  async function submit(e) {
    e.preventDefault();
    setSaving(true);
    setErrors({});
    setError(null);
    try {
      const { publish, startsAt, ...rest } = form;
      const prices = Object.fromEntries(template.zones.map((z) => [z.key, Number(form.prices[z.key] || 0)]));
      const { event } = await api('/events', {
        method: 'POST',
        // datetime-local no tiene zona horaria: se interpreta como hora local del navegador.
        body: { ...rest, prices, startsAt: startsAt ? new Date(startsAt).toISOString() : '' },
      });
      if (publish) await api(`/events/${event.id}/publish`, { method: 'POST' });
      router.push(`/panel/eventos/${event.id}`);
      router.refresh();
    } catch (err) {
      setError(err.message);
      if (err.details) setErrors(Object.fromEntries(err.details.map((d) => [d.field.split('.')[0], d.message])));
      setSaving(false);
    }
  }

  return (
    <div className="mx-auto max-w-3xl px-4 py-12">
      <h1 className="font-display text-4xl font-semibold">Nuevo evento</h1>
      <p className="mt-1 text-muted">Elige la sala y Platea genera todas las butacas con su vista 3D.</p>

      <form onSubmit={submit} className="mt-8 space-y-6" noValidate>
        <section className="card space-y-4 p-6">
          <Field label="Título" error={errors.title}>
            <input className="input" value={form.title} onChange={set('title')} placeholder="Ej. Concierto de fin de año" />
          </Field>
          <Field label="Descripción" error={errors.description}>
            <textarea className="input min-h-28" value={form.description} onChange={set('description')} />
          </Field>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Lugar" error={errors.venueName}>
              <input className="input" value={form.venueName} onChange={set('venueName')} placeholder="Ej. Teatro Municipal" />
            </Field>
            <Field label="Fecha y hora" error={errors.startsAt}>
              <input className="input" type="datetime-local" value={form.startsAt} onChange={set('startsAt')} />
            </Field>
          </div>
          <Field label="Imagen (URL, opcional)" error={errors.imageUrl}>
            <input className="input" value={form.imageUrl} onChange={set('imageUrl')} placeholder="https://images.unsplash.com/..." />
          </Field>
        </section>

        <section className="card space-y-4 p-6">
          <h2 className="font-semibold">Sala</h2>
          <div className="grid gap-3 sm:grid-cols-2">
            {templates.map((t) => (
              <label
                key={t.key}
                className={`cursor-pointer rounded-xl border p-4 transition ${
                  form.venueTemplate === t.key ? 'border-accent bg-accent/10' : 'border-border hover:border-muted'
                }`}
              >
                <input type="radio" name="tpl" value={t.key} checked={form.venueTemplate === t.key} onChange={set('venueTemplate')} className="sr-only" />
                <p className="font-semibold">{t.label}</p>
                <p className="text-sm text-muted">{t.seatCount} butacas · {t.zones.length} zonas</p>
              </label>
            ))}
          </div>

          {template && (
            <div className="space-y-3">
              <h3 className="text-sm text-muted">Precio por zona (S/)</h3>
              {template.zones.map((z) => (
                <div key={z.key} className="flex items-center gap-3">
                  <span className="flex w-40 items-center gap-2 text-sm">
                    <span className="size-3 rounded-full" style={{ background: z.color }} />
                    {z.name}
                  </span>
                  <input className="input max-w-40" type="number" min="1" step="0.5" value={form.prices[z.key] ?? ''} onChange={setPrice(z.key)} placeholder="0" />
                </div>
              ))}
              {errors.prices && <p className="text-xs text-danger">{errors.prices}</p>}
            </div>
          )}
        </section>

        <label className="flex items-center gap-3 text-sm">
          <input type="checkbox" checked={form.publish} onChange={set('publish')} className="size-4 accent-[#f5b544]" />
          Publicar inmediatamente
        </label>

        {error && <p className="rounded-xl bg-danger/10 px-4 py-2.5 text-sm text-danger">{error}</p>}
        <button className="btn-primary" disabled={saving || !template}>
          {saving ? 'Creando sala y butacas…' : 'Crear evento'}
        </button>
      </form>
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
