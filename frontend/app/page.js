import { Armchair, Box, LayoutGrid, MapPin } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import HeroCarousel from '@/components/home/HeroCarousel';
import MoreSections from '@/components/home/MoreSections';
import Rail from '@/components/home/Rail';
import TrendingRail from '@/components/home/TrendingRail';
import { Reveal } from '@/components/motion';
import { CATEGORIES } from '@/lib/categories';
import { getPublishedEvents, getVenues } from '@/lib/events';

export const revalidate = 30;

// Qué tan vendido está un evento (0 a 1): lo usamos para "Tendencias".
const soldShare = (e) => (e.availability.total ? 1 - e.availability.available / e.availability.total : 0);

export default async function HomePage() {
  const [events, venues] = await Promise.all([getPublishedEvents(), getVenues()]);
  const byTrend = [...events].sort((a, b) => soldShare(b) - soldShare(a));
  const hero = byTrend.slice(0, 6);
  const trending = byTrend.slice(0, 10);
  const soon = events.filter((e) => new Date(e.startsAt) - Date.now() < 21 * 86400000);
  const ofCats = (...cats) => events.filter((e) => cats.includes(e.category));

  // Secciones que se van cargando al bajar (las vacías no se muestran).
  const sections = [
    { key: 'trend', icon: 'TREND', title: 'Lo más vendido', subtitle: 'Los eventos que todos están comprando.', events: byTrend.slice(0, 12), href: '/eventos' },
    { key: 'concerts', icon: 'CONCIERTO', title: 'Conciertos', subtitle: 'De la cumbia al metal, en estadios y teatros.', events: ofCats('CONCIERTO'), href: '/eventos?categoria=CONCIERTO' },
    { key: 'sports', icon: 'DEPORTE', title: 'Partidos', subtitle: 'Elige tu tribuna y mira la cancha desde tu asiento.', events: ofCats('DEPORTE'), href: '/eventos?categoria=DEPORTE' },
    { key: 'soon', icon: 'WEEK', title: 'Próximas semanas', subtitle: 'Planes para estas fechas.', events: soon, href: '/eventos' },
    { key: 'stage', icon: 'TEATRO', title: 'Teatro, danza y stand-up', events: ofCats('TEATRO', 'DANZA', 'STANDUP'), href: '/eventos?categoria=TEATRO' },
    { key: 'family', icon: 'INFANTIL', title: 'En familia y aprendizaje', events: ofCats('INFANTIL', 'CONFERENCIA'), href: '/eventos?categoria=INFANTIL' },
  ].filter((s) => s.events.length > 0);

  return (
    <div className="mx-auto max-w-7xl px-4">
      {/* Destacados + tendencias */}
      {hero.length > 0 && (
        <div className="mt-6 grid gap-5 lg:grid-cols-[1fr_340px]">
          <HeroCarousel events={hero} />
          <TrendingRail events={trending} />
        </div>
      )}

      {/* Categorías con ícono */}
      <section className="mt-10" aria-labelledby="cats">
        <h2 id="cats" className="sr-only">
          Categorías
        </h2>
        <Rail label="Categorías">
          <Link href="/eventos" className="group flex w-24 shrink-0 snap-start flex-col items-center gap-2 text-center sm:w-28">
            <span className="grid size-16 place-items-center rounded-2xl bg-primary text-white shadow-md shadow-primary/25 transition-transform duration-200 ease-out group-hover:-translate-y-0.5 group-active:scale-95 sm:size-20">
              <LayoutGrid className="size-7" aria-hidden />
            </span>
            <span className="text-sm font-bold">Todos</span>
          </Link>
          {Object.entries(CATEGORIES).map(([key, c]) => (
            <Link key={key} href={`/eventos?categoria=${key}`} className="group flex w-24 shrink-0 snap-start flex-col items-center gap-2 text-center sm:w-28">
              <span className="relative grid size-16 place-items-center overflow-hidden rounded-2xl bg-night text-white transition-transform duration-200 ease-out group-hover:-translate-y-0.5 group-active:scale-95 sm:size-20">
                <Image src={c.image} alt="" fill sizes="80px" className="object-cover opacity-45 transition-opacity duration-300 group-hover:opacity-60" />
                <c.Icon className="relative size-7" aria-hidden />
              </span>
              <span className="text-sm font-bold">{c.label}</span>
            </Link>
          ))}
        </Rail>
      </section>

      {sections.length > 0 && <MoreSections sections={sections} />}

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

      {/* Recintos */}
      {venues.length > 0 && (
        <section className="mt-12">
          <h2 className="section-title">Recintos</h2>
          <p className="mt-1 text-muted">Los escenarios más importantes de Lima, modelados en 3D.</p>
          <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {venues.map((v) => (
              <div key={v.id} className="card flex min-w-0 items-center gap-4 p-4">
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
