import { Lock, ShieldCheck, Ticket } from 'lucide-react';
import Link from 'next/link';
import Logo from '@/components/Logo';
import { CATEGORIES } from '@/lib/categories';

export default function Footer() {
  return (
    <footer className="mt-20 bg-night text-white/70">
      <div className="border-b border-white/10">
        <div className="mx-auto grid max-w-7xl gap-6 px-4 py-8 sm:grid-cols-3">
          {[
            [Ticket, 'Entradas digitales', 'Tu QR llega al instante, sin imprimir.'],
            [ShieldCheck, 'Butaca garantizada', 'Reserva de 5 min: nadie más puede tomarla.'],
            [Lock, 'Pago protegido', 'Pasarela simulada en este proyecto académico.'],
          ].map(([Icon, t, d]) => (
            <div key={t} className="flex items-center gap-3">
              <span className="grid size-11 place-items-center rounded-xl bg-white/10">
                <Icon className="size-5 text-accent" />
              </span>
              <div>
                <p className="font-semibold text-white">{t}</p>
                <p className="text-sm">{d}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-12 sm:grid-cols-2 lg:grid-cols-4">
        <div>
          <Logo light />
          <p className="mt-4 max-w-xs text-sm">La boletería donde ves el escenario desde tu butaca antes de comprar.</p>
        </div>
        <FooterCol title="Categorías">
          {Object.entries(CATEGORIES).map(([k, c]) => (
            <li key={k}>
              <Link href={`/eventos?categoria=${k}`} className="hover:text-white">
                {c.label}
              </Link>
            </li>
          ))}
        </FooterCol>
        <FooterCol title="Tu cuenta">
          <li><Link href="/mis-entradas" className="hover:text-white">Mis entradas</Link></li>
          <li><Link href="/cuenta" className="hover:text-white">Ajustes de cuenta</Link></li>
          <li><Link href="/login" className="hover:text-white">Iniciar sesión</Link></li>
        </FooterCol>
        <FooterCol title="Organizadores">
          <li><Link href="/registro" className="hover:text-white">Vende con Platea</Link></li>
          <li><Link href="/panel" className="hover:text-white">Panel del organizador</Link></li>
          <li><Link href="/panel/check-in" className="hover:text-white">Validar entradas</Link></li>
        </FooterCol>
      </div>

      <div className="border-t border-white/10">
        <div className="mx-auto flex max-w-7xl flex-col gap-2 px-4 py-5 text-xs sm:flex-row sm:justify-between">
          <p>© 2026 Platea · Proyecto académico de Desarrollo de Aplicaciones Web Avanzado (Tecsup).</p>
          <p>Eventos ficticios en recintos reales de Lima · distribución de butacas referencial · pagos simulados.</p>
        </div>
      </div>
    </footer>
  );
}

function FooterCol({ title, children }) {
  return (
    <div className="text-sm">
      <p className="font-semibold text-white">{title}</p>
      <ul className="mt-4 space-y-2.5">{children}</ul>
    </div>
  );
}
