import { ArrowRight, Armchair, Box, MapPin, TrendingUp } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import EventCard from '@/components/EventCard';
import HeroCarousel from '@/components/home/HeroCarousel';
import { Reveal, Stagger, StaggerItem } from '@/components/motion';
import { CATEGORIES } from '@/lib/categories';
import { getPublishedEvents, getVenues } from '@/lib/events';
import { dateShort, money } from '@/lib/format';

export const revalidate = 30;

export default async function HomePage() {
  const [events, venues] = await Promise.all([getPublishedEvents(), getVenues()]);
  const featured = events.slice(0, 5);
  // "Tendencias": los que más se están vendiendo.
  const trending = [...events].sort((a, b) => a.availability.available / a.availability.total - b.availability.available / b.availability.total).slice(0, 3);
  const thisWeek = events.filter((e) => new Date(e.startsAt) - Date.now() < 10 * 86400000);

  return (
    <div className="mx-auto max-w-7xl px-4">
      {/* Destacados + tendencias */}
      {featured.length > 0 && (
        <div className="mt-6 grid gap-5 lg:grid-cols-[1fr_320px]">
          <HeroCarousel events={featured} />
          <aside className="card hidden flex-col p-5 lg:flex">
            <h2 className="flex items-center gap-2 text-xl font-extrabold">
              <TrendingUp className="size-5 text-primary" /> Tendencias
            </h2>
            <div className="mt-4 flex flex-1 flex-col gap-3">
              {trending.map((e, k) => (
                <Link key={e.id} href={`/eventos/${e.slug}`} className="group flex flex-1 items-center gap-3 rounded-xl p-1.5 transition hover:bg-surface-2">
                  <span className="w-5 text-center text-2xl font-extrabold text-primary/30 transition group-hover:text-primary">{k + 1}</span>
                  <span className="relative aspect-square w-20 shrink-0 overflow-hidden rounded-xl">
                    {e.imageUrl && <Image src={e.imageUrl} alt="" fill sizes="80px" className="object-cover" />}
                  </span>
                  <span className="min-w-0">
                    <span className="block text-[11px] font-bold uppercase text-primary">{dateShort(e.startsAt)}</span>
                    <span className="line-clamp-2 text-sm font-bold leading-snug">{e.title}</span>
                    <span className="block text-xs text-muted">desde {money(e.minPrice)}</span>
                  </span>
                </Link>
              ))}
            </div>
          </aside>
        </div>
      )}

      {/* Categorías con foto */}
      <section className="mt-12">
        <h2 className="section-title">Explora por categoría</h2>
        <Stagger className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6" step={0.05}>
          {Object.entries(CATEGORIES).map(([key, c]) => (
            <StaggerItem key={key}>
              <Link href={`/eventos?categoria=${key}`} className="group relative block aspect-[4/3] overflow-hidden rounded-2xl bg-night">
                <Image src={c.image} alt="" fill sizes="(min-width: 1024px) 16vw, 50vw" className="object-cover opacity-80 transition duration-500 group-hover:scale-110 group-hover:opacity-100" />
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/10 to-transparent" />
                <span className="absolute bottom-3 left-3 flex items-center gap-2 font-display text-lg font-extrabold text-white">
                  <c.Icon className="size-5" /> {c.label}
                </span>
              </Link>
            </StaggerItem>
          ))}
        </Stagger>
      </section>

      {/* Imperdibles */}
      {events.length > 0 && (
        <section className="card mt-12 p-5 sm:p-7">
          <div className="flex items-end justify-between gap-4">
            <h2 className="section-title">
              ¡Planes <span className="text-primary">imperdibles!</span>
            </h2>
            <Link href="/eventos" className="flex items-center gap-1 text-sm font-bold text-primary hover:underline">
              Ver todos <ArrowRight className="size-4" />
            </Link>
          </div>
          <Stagger className="mt-6 grid grid-cols-2 gap-x-4 gap-y-8 md:grid-cols-3 lg:grid-cols-4">
            {events.slice(0, 8).map((e, k) => (
              <StaggerItem key={e.id}>
                <EventCard event={e} priority={k < 4} />
              </StaggerItem>
            ))}
          </Stagger>
        </section>
      )}

      {/* Diferenciador de Platea */}
      <Reveal className="relative mt-12 overflow-hidden rounded-3xl bg-night text-white">
        <div className="grid items-center gap-8 p-7 sm:p-12 lg:grid-cols-2">
          <div>
            <span className="chip bg-white/10 text-accent-strong">Solo en Platea</span>
            <h2 className="mt-4 text-3xl font-extrabold sm:text-5xl">
              Mira el escenario <span className="text-accent">desde tu butaca</span> antes de pagar
            </h2>
            <p className="mt-4 max-w-md text-white/70">Toca cualquier asiento del mapa y la cámara 3D se ubica ahí. Sin sorpresas: sabes exactamente qué verás esa noche.</p>
            <ul className="mt-6 space-y-3 text-sm">
              {[
                [Armchair, 'Elige tu butaca en el mapa de la sala'],
                [Box, 'Mira la vista real en 3D desde ese asiento'],
                [MapPin, 'Recintos reales de Lima'],
              ].map(([Icon, t]) => (
                <li key={t} className="flex items-center gap-3">
                  <span className="grid size-9 place-items-center rounded-lg bg-white/10">
                    <Icon className="size-4 text-accent" />
                  </span>
                  {t}
                </li>
              ))}
            </ul>
          </div>
          <div className="relative aspect-[4/3] overflow-hidden rounded-2xl ring-1 ring-white/10">
            <Image src="https://images.unsplash.com/photo-1507924538820-ede94a04019d?w=1200&q=70&auto=format&fit=crop" alt="" fill sizes="(min-width: 1024px) 560px, 100vw" className="object-cover" />
            <div className="absolute inset-0 bg-gradient-to-t from-night/80 to-transparent" />
            <div className="absolute bottom-4 left-4 right-4 rounded-xl bg-black/60 p-3 text-sm backdrop-blur">
              <b>Fila G · Butaca 12</b> <span className="text-white/70">— A 8.7 m del escenario · Vista centrada</span>
            </div>
          </div>
        </div>
      </Reveal>

      {/* Esta semana */}
      {thisWeek.length > 0 && (
        <section className="mt-12">
          <h2 className="section-title">Esta semana en Lima</h2>
          <div className="no-scrollbar -mx-4 mt-5 flex snap-x gap-4 overflow-x-auto px-4 pb-2">
            {thisWeek.map((e) => (
              <div key={e.id} className="w-56 shrink-0 snap-start">
                <EventCard event={e} />
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Recintos */}
      {venues.length > 0 && (
        <section className="mt-12">
          <h2 className="section-title">Recintos</h2>
          <p className="mt-1 text-muted">Los escenarios más importantes de Lima, modelados en 3D.</p>
          <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {venues.map((v) => (
              <div key={v.id} className="card flex items-center gap-4 p-4">
                <span className="grid size-12 shrink-0 place-items-center rounded-xl bg-primary/10 text-primary">
                  <MapPin className="size-5" />
                </span>
                <div className="min-w-0">
                  <p className="truncate font-bold">{v.name}</p>
                  <p className="truncate text-sm text-muted">{v.address}</p>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Organizadores */}
      <section className="mt-12 overflow-hidden rounded-3xl bg-primary text-white">
        <div className="flex flex-col items-start justify-between gap-6 p-8 sm:flex-row sm:items-center sm:p-10">
          <div>
            <p className="text-sm font-semibold uppercase tracking-wider text-white/70">Organizadores</p>
            <h2 className="mt-1 text-2xl font-extrabold sm:text-3xl">¿Tienes un evento? Véndelo con vista 3D.</h2>
            <p className="mt-1 text-white/80">Elige el recinto, define precios por zona y mira tus ventas en vivo.</p>
          </div>
          <Link href="/registro" className="btn-light !px-6 !py-3">
            Empieza a vender
          </Link>
        </div>
      </section>
    </div>
  );
}
