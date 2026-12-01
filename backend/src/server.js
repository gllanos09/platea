import { app } from './app.js';
import { env } from './config/env.js';
import { prisma } from './lib/prisma.js';
import { expireStale } from './services/booking.service.js';

const server = app.listen(env.PORT, () => {
  console.log(`🎭 Platea API escuchando en http://localhost:${env.PORT}`);
});

// Libera butacas con reserva vencida y expira órdenes pendientes cada 30 s.
// (Las consultas ya ignoran reservas vencidas; esto solo deja la base ordenada.)
const job = setInterval(async () => {
  try {
    const { seats, orders } = await expireStale();
    if (seats || orders) console.log(`⏱️  Liberadas ${seats} butacas, ${orders} órdenes vencidas`);
  } catch (err) {
    console.error('Error liberando reservas:', err.message);
  }
}, 30_000);

async function shutdown() {
  clearInterval(job);
  server.close();
  await prisma.$disconnect();
  process.exit(0);
}
process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);
