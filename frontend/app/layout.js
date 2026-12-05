import { Fraunces, Inter } from 'next/font/google';
import Footer from '@/components/Footer';
import Navbar from '@/components/Navbar';
import { MotionProvider } from '@/components/motion';
import { WelcomeCurtain } from '@/components/Curtain';
import './globals.css';

const inter = Inter({ subsets: ['latin'], variable: '--font-inter' });
// Serif con contraste alto para títulos: evoca carteleras y programas de teatro.
const display = Fraunces({ subsets: ['latin'], variable: '--font-display-serif', axes: ['opsz', 'SOFT'] });

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000';

export const metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: 'Platea — Entradas con vista 3D desde tu butaca', template: '%s · Platea' },
  description:
    'Compra entradas para conciertos, teatro, stand-up y conferencias en Lima viendo en 3D cómo se ve el escenario desde cada butaca.',
  openGraph: { siteName: 'Platea', type: 'website', locale: 'es_PE' },
};

export const viewport = { themeColor: '#ffffff' };

// El layout NO lee cookies: así las páginas públicas pueden ser estáticas (SSG/ISR).
// La sesión de la barra se obtiene en el cliente (Navbar → /api/auth/session).
export default function RootLayout({ children }) {
  return (
    <html lang="es" className={`${inter.variable} ${display.variable}`}>
      <body className="flex min-h-dvh flex-col antialiased">
        <MotionProvider>
          <Navbar />
          <main className="flex-1">{children}</main>
          <Footer />
          <WelcomeCurtain />
        </MotionProvider>
      </body>
    </html>
  );
}
