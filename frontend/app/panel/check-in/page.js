import Link from 'next/link';
import CheckInBox from '@/components/panel/CheckInBox';

export const metadata = { title: 'Validar entradas', robots: { index: false } };

export default function CheckInPage() {
  return (
    <div className="mx-auto max-w-xl px-4 py-12">
      <Link href="/panel" className="text-sm text-muted hover:text-foreground">
        ← Mis eventos
      </Link>
      <h1 className="mt-2 text-3xl font-extrabold sm:text-4xl">Puerta de ingreso</h1>
      <p className="mt-1 mb-6 text-muted">Cada entrada solo puede usarse una vez.</p>
      <CheckInBox />
    </div>
  );
}
