import Image from 'next/image';
import Link from 'next/link';
import EventCard from '@/components/EventCard';
import HeroTitle from '@/components/HeroTitle';
import { Reveal, Stagger, StaggerItem } from '@/components/motion';
import { CATEGORIES } from '@/lib/categories';
import { getPublishedEvents, getVenues } from '@/lib/events';

export const revalidate = 30;

const STEPS = [
  ['01', 'Toca una butaca', 'Cada asiento del mapa es interactivo y muestra su precio y zona.'],
  ['02', 'Mira el escenario', 'La cámara 3D se ubica en ese asiento exacto: ves lo que verás esa noche.'],
  ['03', 'Resérvala 5 minutos', 'Nadie más puede tomarla mientras pagas. Recibes tu entrada con QR.'],
];

export default async function HomePage() {
  const [events, venues] = await Promise.all([getPublishedEvents(), getVenues()]);
  const featured = events.slice(0, 6);

  return (
    <>
      {/* HERO: sala oscura con reflectores en movimiento */}
      <section className="relative overflow-hidden bg-night text-white">
        <Image
          src="https://images.unsplash.com/photo-1507924538820-ede94a04019d?w=2000&q=70&auto=format&fit=crop"
          alt=""
          fill
          priority
          sizes="100vw"
          className="kenburns object-cover opacity-45"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-night/40 via-night/60 to-night" />
        <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden>
          <span className="beam left-[8%]" />
          <span className="beam left-[58%]" style={{ animationDelay: '-4.5s', animationDuration: '11s' }} />
        </div>

        <div className="relative mx-auto max-w-6xl px-4 pb-24 pt-20 sm:pb-32 sm:pt-28">
          <Reveal y={12}>
            <span className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1.5 text-xs font-semibold uppercase tracking-[0.18em] text-accent-strong ring-1 ring-white/20 backdrop-blur">
              <span className="size-1.5 animate-pulse rounded-full bg-accent" /> Entradas con vista previa 3D
            </span>
          </Reveal>
          <HeroTitle />
          <Reveal delay={0.5}>
            <p className="mt-6 max-w-xl text-lg text-white/75">
              Toca cualquier asiento y Platea te muestra en 3D lo que vas a ver. Conciertos, teatro y stand-up en los mejores escenarios de Lima.
            </p>
          </Reveal>
          <Reveal delay={0.65} className="mt-10 flex flex-wrap gap-3">
            <Link href="/eventos" className="btn-primary !px-7 !py-3 text-base">
              Ver cartelera
            </Link>
            <Link href="/registro" className="btn-light !px-7 !py-3 text-base">
              Organizar un evento
            </Link>
          </Reveal>
        </div>

        {/* Cinta de categorías */}
        <div className="relative border-t border-white/10 bg-white/5 py-4 backdrop-blur">
          <div className="marquee flex w-max gap-10 whitespace-nowrap text-sm font-medium text-white/70">
            {[...Array(2)].flatMap((_, k) =>
              Object.values(CATEGORIES).concat(Object.values(CATEGORIES)).map((c, i) => (
                <span key={`${k}-${i}`}>
                  {c.icon} {c.label}
                </span>
              ))
            )}
          </div>
        </div>
      </section>

      {/* Cómo funciona */}
      <section className="mx-auto max-w-6xl px-4 py-20">
        <Reveal>
          <h2 className="font-display text-3xl font-semibold sm:text-4xl">Así de simple</h2>
        </Reveal>
        <Stagger className="mt-8 grid gap-4 sm:grid-cols-3">
          {STEPS.map(([n, title, text]) => (
            <StaggerItem key={n} className="card group p-6 transition hover:-translate-y-1">
              <span className="font-display text-4xl font-semibold text-primary/25 transition group-hover:text-primary">{n}</span>
              <p className="mt-3 text-lg font-semibold">{title}</p>
              <p className="mt-1 text-sm text-muted">{text}</p>
            </StaggerItem>
          ))}
        </Stagger>
      </section>

      {/* Próximos eventos */}
      {featured.length > 0 && (
        <section className="mx-auto max-w-6xl px-4">
          <Reveal className="flex items-end justify-between gap-4">
            <div>
              <p className="text-sm font-semibold uppercase tracking-[0.2em] text-primary">Cartelera</p>
              <h2 className="mt-1 font-display text-3xl font-semibold sm:text-4xl">Próximamente</h2>
            </div>
            <Link href="/eventos" className="text-sm font-semibold text-primary hover:underline">
              Ver todos →
            </Link>
          </Reveal>
          <Stagger className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {featured.map((e) => (
              <StaggerItem key={e.id}>
                <EventCard event={e} />
              </StaggerItem>
            ))}
          </Stagger>
        </section>
      )}

      {/* Recintos */}
      {venues.length > 0 && (
        <section className="mx-auto max-w-6xl px-4 py-20">
          <Reveal>
            <p className="text-sm font-semibold uppercase tracking-[0.2em] text-primary">Escenarios</p>
            <h2 className="mt-1 font-display text-3xl font-semibold sm:text-4xl">Los escenarios de Lima, en 3D</h2>
            <p className="mt-2 max-w-2xl text-muted">Recintos reales de la ciudad modelados en Platea para que elijas tu butaca con confianza.</p>
          </Reveal>
          <Stagger className="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-3" step={0.06}>
            {venues.map((v) => (
              <StaggerItem key={v.id} className="card flex items-start gap-4 p-5">
                <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-primary/10 text-xl" aria-hidden>
                  {v.template === 'THEATER' ? '🎭' : '🏛️'}
                </span>
                <div className="min-w-0">
                  <p className="font-semibold">{v.name}</p>
                  <p className="text-sm text-muted">{v.district}</p>
                  <p className="mt-1 text-xs text-muted">{v.templateLabel.split(' (')[0]} · {v.seatCount} butacas modeladas</p>
                </div>
              </StaggerItem>
            ))}
          </Stagger>
        </section>
      )}

      {/* CTA organizadores */}
      <section className="mx-auto max-w-6xl px-4">
        <Reveal className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-primary to-[#7c1d4a] p-10 text-white sm:p-14">
          <div className="pointer-events-none absolute -right-20 -top-20 size-72 rounded-full bg-accent/30 blur-3xl" aria-hidden />
          <h2 className="max-w-xl font-display text-3xl font-semibold sm:text-4xl">¿Organizas eventos? Vende con vista 3D desde el primer día.</h2>
          <p className="mt-3 max-w-lg text-white/80">Elige el recinto, define precios por zona y Platea genera el mapa de butacas, la vista 3D y las estadísticas en vivo.</p>
          <Link href="/registro" className="btn mt-8 bg-white !px-7 !py-3 text-primary hover:bg-white/90">
            Crear cuenta de organizador
          </Link>
        </Reveal>
      </section>
    </>
  );
}
