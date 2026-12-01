const API_URL = process.env.API_URL || 'http://localhost:3001';

/** @type {import('next').NextConfig} */
const nextConfig = {
  // BFF: el navegador llama a /api/* en el MISMO dominio del frontend y Next lo reenvía a Express.
  // Así la cookie httpOnly es de primera parte y no hay problemas de CORS ni cookies de terceros.
  async rewrites() {
    return [{ source: '/api/:path*', destination: `${API_URL}/api/:path*` }];
  },
  images: {
    // Los organizadores pueden usar imágenes de cualquier dominio HTTPS.
    remotePatterns: [{ protocol: 'https', hostname: '**' }],
  },
};

export default nextConfig;
