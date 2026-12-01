import { Fraunces, Inter } from 'next/font/google';
import Footer from '@/components/Footer';
import Navbar from '@/components/Navbar';
import { MotionProvider } from '@/components/motion';
import './globals.css';

const inter = Inter({ subsets: ['latin'], variable: '--font-inter' });
const fraunces = Fraunces({ subsets: ['latin'], variable: '--font-fraunces' });

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000';

export const metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: 'Platea — Mira tu butaca antes de comprar', template: '%s · Platea' },
  description:
    'Compra entradas para conciertos, teatro, stand-up y conferencias en Lima viendo en 3D cómo se ve el escenario desde cada butaca.',
  openGraph: { siteName: 'Platea', type: 'website', locale: 'es_PE' },
};

export const viewport = { themeColor: '#faf7f2' };

// El layout NO lee cookies: así las páginas públicas pueden ser estáticas (SSG/ISR).
// La sesión de la barra se obtiene en el cliente (Navbar → /api/auth/session).
export default function RootLayout({ children }) {
  return (
    <html lang="es" className={`${inter.variable} ${fraunces.variable}`}>
      <body className="flex min-h-dvh flex-col antialiased">
        <MotionProvider>
          <Navbar />
          <main className="flex-1">{children}</main>
          <Footer />
        </MotionProvider>
      </body>
    </html>
  );
}
