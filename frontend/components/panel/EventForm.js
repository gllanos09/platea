'use client';

import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { api } from '@/lib/api';
import { CATEGORIES } from '@/lib/categories';

export default function EventForm() {
  const router = useRouter();
  const [venues, setVenues] = useState([]);
  const [templates, setTemplates] = useState([]);
  const [form, setForm] = useState({
    title: '',
    description: '',
    venueId: '',
    category: 'CONCIERTO',
    startsAt: '',
    durationMin: '',
    minAge: '',
    imageUrl: '',
    videoUrl: '',
    prices: {},
    publish: true,
  });
  const [errors, setErrors] = useState({});
  const [error, setError] = useState(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    api('/venues').then((d) => setVenues(d.venues));
    api('/venue-templates').then((d) => setTemplates(d.templates));
  }, []);

  const venue = venues.find((v) => v.id === form.venueId);
  const template = venue && templates.find((t) => t.key === venue.template);
  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.type === 'checkbox' ? e.target.checked : e.target.value }));
  const setPrice = (key) => (e) => setForm((f) => ({ ...f, prices: { ...f.prices, [key]: e.target.value } }));

  async function submit(e) {
    e.preventDefault();
    setSaving(true);
    setErrors({});
    setError(null);
    try {
      const { publish, startsAt, prices: _p, durationMin, minAge, ...rest } = form;
      if (!template) throw Object.assign(new Error('Elige un recinto'), { details: [{ field: 'venueId', message: 'Elige un recinto' }] });
      const prices = Object.fromEntries(template.zones.map((z) => [z.key, Number(form.prices[z.key] || 0)]));
      const { event } = await api('/events', {
        method: 'POST',
        body: {
          ...rest,
          prices,
          // datetime-local no tiene zona horaria: se interpreta como hora local del navegador.
          startsAt: startsAt ? new Date(startsAt).toISOString() : '',
          ...(durationMin && { durationMin: Number(durationMin) }),
          ...(minAge !== '' && { minAge: Number(minAge) }),
        },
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
      <h1 className="text-3xl font-extrabold sm:text-4xl">Nuevo evento</h1>
      <p className="mt-1 text-muted">Elige el recinto y Platea genera todas las butacas con su vista 3D.</p>

      <form onSubmit={submit} className="mt-8 space-y-6" noValidate>
        <section className="card space-y-4 p-6">
          <h2 className="font-semibold">Datos del evento</h2>
          <Field label="Título" error={errors.title}>
            <input className="input" value={form.title} onChange={set('title')} placeholder="Ej. Concierto de fin de año" />
          </Field>
          <Field label="Categoría" error={errors.category}>
            <div className="flex flex-wrap gap-2">
              {Object.entries(CATEGORIES).map(([key, c]) => (
                <label
                  key={key}
                  className={`flex cursor-pointer items-center gap-1.5 rounded-full border px-4 py-2 text-sm transition has-[:focus-visible]:ring-4 has-[:focus-visible]:ring-primary/30 ${
                    form.category === key ? 'border-primary bg-primary/10 font-semibold text-primary' : 'border-border text-muted hover:text-foreground'
                  }`}
                >
                  <input type="radio" name="category" value={key} checked={form.category === key} onChange={set('category')} className="sr-only" />
                  <c.Icon className="size-4" aria-hidden /> {c.label}
                </label>
              ))}
            </div>
          </Field>
          <Field label="Descripción" error={errors.description}>
            <textarea className="input min-h-32" value={form.description} onChange={set('description')} placeholder="¿De qué trata? ¿Quiénes se presentan?" />
          </Field>
          <div className="grid gap-4 sm:grid-cols-3">
            <Field label="Fecha y hora" error={errors.startsAt}>
              <input className="input" type="datetime-local" value={form.startsAt} onChange={set('startsAt')} />
            </Field>
            <Field label="Duración (min)" error={errors.durationMin}>
              <input className="input" type="number" min="10" value={form.durationMin} onChange={set('durationMin')} placeholder="90" />
            </Field>
            <Field label="Edad mínima" error={errors.minAge}>
              <input className="input" type="number" min="0" max="21" value={form.minAge} onChange={set('minAge')} placeholder="0 = todo público" />
            </Field>
          </div>
        </section>

        <section className="card space-y-4 p-6">
          <h2 className="font-semibold">Imagen y video</h2>
          <Field label="Imagen de portada (URL)" error={errors.imageUrl}>
            <input className="input" value={form.imageUrl} onChange={set('imageUrl')} placeholder="https://images.unsplash.com/..." />
          </Field>
          <Field label="Video (URL de YouTube o archivo .mp4, opcional)" error={errors.videoUrl}>
            <input className="input" value={form.videoUrl} onChange={set('videoUrl')} placeholder="https://www.youtube.com/watch?v=..." />
          </Field>
          <p className="text-xs text-muted">Un .mp4 se reproduce de fondo en la portada; un enlace de YouTube aparece como sección de video.</p>
        </section>

        <section className="card space-y-4 p-6">
          <h2 className="font-semibold">Recinto</h2>
          {errors.venueId && <p className="text-xs text-danger">{errors.venueId}</p>}
          <div className="grid gap-3 sm:grid-cols-2">
            {venues.map((v) => (
              <label
                key={v.id}
                className={`cursor-pointer rounded-xl border p-4 transition has-[:focus-visible]:ring-4 has-[:focus-visible]:ring-primary/30 ${
                  form.venueId === v.id ? 'border-primary bg-primary/5 ring-4 ring-primary/10' : 'border-border hover:border-foreground/30'
                }`}
              >
                <input type="radio" name="venue" value={v.id} checked={form.venueId === v.id} onChange={set('venueId')} className="sr-only" />
                <p className="font-semibold">{v.name}</p>
                <p className="text-sm text-muted">{v.district}</p>
                <p className="mt-1 text-xs text-muted">
                  {v.templateLabel} · {v.seatCount} butacas
                </p>
              </label>
            ))}
          </div>

          {template && (
            <div className="space-y-3 border-t border-border pt-4">
              <h3 className="text-sm font-semibold">Precio por zona (S/)</h3>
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
          <input type="checkbox" checked={form.publish} onChange={set('publish')} className="size-4 accent-[#e0245e]" />
          Publicar inmediatamente
        </label>

        {error && <p className="rounded-xl bg-danger/10 px-4 py-2.5 text-sm text-danger">{error}</p>}
        <button className="btn-primary" disabled={saving}>
          {saving ? 'Creando sala y butacas…' : 'Crear evento'}
        </button>
      </form>
    </div>
  );
}

function Field({ label, error, children }) {
  return (
    <div className="block">
      <span className="mb-1.5 block text-sm text-muted">{label}</span>
      {children}
      {error && <span className="mt-1 block text-xs text-danger">{error}</span>}
    </div>
  );
}
