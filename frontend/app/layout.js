import { Fraunces, Inter } from 'next/font/google';
import Navbar from '@/components/Navbar';
import { getSessionUser } from '@/lib/server-api';
import './globals.css';

const inter = Inter({ subsets: ['latin'], variable: '--font-inter' });
const fraunces = Fraunces({ subsets: ['latin'], variable: '--font-fraunces' });

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000';

export const metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: 'Platea — Mira tu butaca antes de comprar', template: '%s · Platea' },
  description:
    'Compra entradas para conciertos, obras y conferencias viendo en 3D cómo se ve el escenario desde cada butaca.',
  openGraph: { siteName: 'Platea', type: 'website', locale: 'es_PE' },
};

export default async function RootLayout({ children }) {
  const user = await getSessionUser();
  return (
    <html lang="es" className={`${inter.variable} ${fraunces.variable}`}>
      <body className="min-h-dvh antialiased">
        <Navbar user={user} />
        <main>{children}</main>
      </body>
    </html>
  );
}
