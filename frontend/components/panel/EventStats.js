'use client';

import Link from 'next/link';
import { useCallback, useEffect, useState } from 'react';
import { Area, AreaChart, Bar, BarChart, CartesianGrid, Cell, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import CheckInBox from '@/components/panel/CheckInBox';
import { api } from '@/lib/api';
import { capitalize, dateLong, dateShort, money, time } from '@/lib/format';

const AXIS = { stroke: '#6b6377', fontSize: 12, tickLine: false, axisLine: false };
const GRID = { stroke: '#e9e2d7', strokeDasharray: '0', vertical: false };

export default function EventStats({ eventId }) {
  const [data, setData] = useState(null);
  const [error, setError] = useState(null);

  const load = useCallback(() => {
    api(`/organizer/events/${eventId}/stats`)
      .then(setData)
      .catch((e) => setError(e.message));
  }, [eventId]);

  // Se actualiza cada 4 s: en la demo, el panel se mueve mientras el público compra.
  useEffect(() => {
    load();
    const id = setInterval(() => document.visibilityState === 'visible' && load(), 4000);
    return () => clearInterval(id);
  }, [load]);

  if (error && !data) return <p className="p-10 text-center text-danger">{error}</p>;
  if (!data) return <p className="p-10 text-center text-muted">Cargando estadísticas…</p>;

  const { event, availability: a } = data;
  let acc = 0;
  const timeline = data.timeline.map((t) => {
    acc += t.tickets;
    return { label: `${dateShort(t.bucket)} ${time(t.bucket)}`, tickets: acc, sold: t.tickets };
  });
  // Punto inicial en 0 una hora antes de la primera venta, para que la curva tenga forma.
  if (data.timeline.length) {
    const first = new Date(new Date(data.timeline[0].bucket).getTime() - 3600 * 1000);
    timeline.unshift({ label: `${dateShort(first)} ${time(first)}`, tickets: 0, sold: 0 });
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <Link href="/panel" className="text-sm text-muted hover:text-foreground">
        ← Mis eventos
      </Link>
      <div className="mt-2 flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-3xl font-extrabold sm:text-4xl">{event.title}</h1>
          <p className="text-muted">
            {capitalize(dateLong(event.startsAt))} · {time(event.startsAt)}
          </p>
        </div>
        <span className="flex items-center gap-2 text-xs text-muted">
          <span className="size-2 animate-pulse rounded-full bg-success" /> En vivo
        </span>
      </div>

      <div className="mt-6 grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Kpi label="Recaudado" value={money(data.revenue)} sub={`${data.orders} compra${data.orders === 1 ? '' : 's'}`} />
        <Kpi label="Vendidas" value={`${a.sold} / ${a.total}`} sub={`${Math.round((a.sold / a.total) * 100)}% de la sala`} />
        <Kpi label="Reservadas ahora" value={a.held} sub="personas eligiendo" highlight={a.held > 0} />
        <Kpi label="Ingresaron" value={data.checkedIn} sub={`de ${a.sold} entradas`} />
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <section className="card p-5">
          <h2 className="font-semibold">Entradas vendidas por zona</h2>
          <p className="text-sm text-muted">Vendidas sobre la capacidad de cada zona</p>
          <div className="mt-4 h-64">
            <ResponsiveContainer>
              <BarChart data={data.byZone} margin={{ top: 8, right: 8, left: -12, bottom: 0 }} barCategoryGap="30%">
                <CartesianGrid {...GRID} />
                <XAxis dataKey="name" {...AXIS} />
                <YAxis allowDecimals={false} {...AXIS} />
                <Tooltip
                  cursor={{ fill: '#1a142308' }}
                  content={({ active, payload }) =>
                    active && payload?.length ? (
                      <TooltipBox>
                        <p className="font-semibold">{payload[0].payload.name}</p>
                        <p>
                          {payload[0].payload.sold} de {payload[0].payload.total} vendidas
                        </p>
                        <p className="text-muted">{money(payload[0].payload.revenue)}</p>
                      </TooltipBox>
                    ) : null
                  }
                />
                <Bar dataKey="sold" radius={[4, 4, 0, 0]} maxBarSize={56}>
                  {data.byZone.map((z) => (
                    <Cell key={z.id} fill={z.color} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </section>

        <section className="card p-5">
          <h2 className="font-semibold">Entradas vendidas en el tiempo</h2>
          <p className="text-sm text-muted">Acumulado por hora</p>
          <div className="mt-4 h-64">
            {timeline.length ? (
              <ResponsiveContainer>
                <AreaChart data={timeline} margin={{ top: 8, right: 8, left: -12, bottom: 0 }}>
                  <defs>
                    <linearGradient id="fillAccent" x1="0" x2="0" y1="0" y2="1">
                      <stop offset="0" stopColor="#e0245e" stopOpacity={0.25} />
                      <stop offset="1" stopColor="#e0245e" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid {...GRID} />
                  <XAxis dataKey="label" {...AXIS} minTickGap={24} />
                  <YAxis allowDecimals={false} {...AXIS} />
                  <Tooltip
                    cursor={{ stroke: '#6b6377', strokeWidth: 1 }}
                    content={({ active, payload }) =>
                      active && payload?.length ? (
                        <TooltipBox>
                          <p className="font-semibold">{payload[0].payload.label}</p>
                          <p>{payload[0].payload.tickets} entradas en total</p>
                          <p className="text-muted">+{payload[0].payload.sold} en esa hora</p>
                        </TooltipBox>
                      ) : null
                    }
                  />
                  <Area type="monotone" dataKey="tickets" stroke="#e0245e" strokeWidth={2} fill="url(#fillAccent)" activeDot={{ r: 5 }} />
                </AreaChart>
              </ResponsiveContainer>
            ) : (
              <p className="grid h-full place-items-center text-sm text-muted">Aún no hay ventas</p>
            )}
          </div>
        </section>
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <section className="card p-5">
          <h2 className="font-semibold">Últimas compras</h2>
          {data.recent.length ? (
            <ul className="mt-3 divide-y divide-border text-sm">
              {data.recent.map((o) => (
                <li key={o.id} className="flex justify-between py-2.5">
                  <span>
                    {o.buyer} <span className="text-muted">· {o.tickets} entrada{o.tickets > 1 ? 's' : ''}</span>
                  </span>
                  <span className="text-muted">
                    {money(o.total)} · {time(o.paidAt)}
                  </span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-3 text-sm text-muted">Sin compras todavía.</p>
          )}
        </section>
        <CheckInBox onDone={load} initialMode="manual" />
      </div>

      <details className="mt-6 text-sm text-muted">
        <summary className="cursor-pointer">Ver datos en tabla</summary>
        <table className="mt-3 w-full text-left">
          <thead>
            <tr className="border-b border-border">
              <th className="py-2">Zona</th>
              <th>Precio</th>
              <th>Vendidas</th>
              <th>Reservadas</th>
              <th>Capacidad</th>
              <th>Recaudado</th>
            </tr>
          </thead>
          <tbody>
            {data.byZone.map((z) => (
              <tr key={z.id} className="border-b border-border/50">
                <td className="py-2">{z.name}</td>
                <td>{money(z.price)}</td>
                <td>{z.sold}</td>
                <td>{z.held}</td>
                <td>{z.total}</td>
                <td>{money(z.revenue)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </details>
    </div>
  );
}

function Kpi({ label, value, sub, highlight }) {
  return (
    <div className={`card p-4 ${highlight ? 'border-primary/40' : ''}`}>
      <p className="text-xs uppercase tracking-wider text-muted">{label}</p>
      <p className="mt-1 text-2xl font-semibold tabular-nums">{value}</p>
      <p className="text-xs text-muted">{sub}</p>
    </div>
  );
}

function TooltipBox({ children }) {
  return <div className="rounded-xl border border-border bg-surface-2 px-3 py-2 text-xs shadow-xl">{children}</div>;
}
