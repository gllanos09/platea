import cookieParser from 'cookie-parser';
import cors from 'cors';
import express from 'express';
import helmet from 'helmet';
import morgan from 'morgan';
import { env, isProd } from './config/env.js';
import { errorHandler, notFoundHandler } from './middlewares/error.js';
import { listTemplates, listVenues } from './controllers/events.controller.js';
import { myTickets } from './controllers/booking.controller.js';
import { requireAuth, requireBuyer } from './middlewares/auth.js';
import adminRoutes from './routes/admin.routes.js';
import authRoutes from './routes/auth.routes.js';
import checkinRoutes from './routes/checkin.routes.js';
import eventsRoutes from './routes/events.routes.js';
import ordersRoutes from './routes/orders.routes.js';
import organizerRoutes from './routes/organizer.routes.js';

export const app = express();

// Render/Vercel están detrás de un proxy: necesario para IP real y cookies secure.
app.set('trust proxy', 1);

app.use(helmet());
app.use(cors({ origin: env.FRONTEND_URL, credentials: true }));
app.use(express.json({ limit: '100kb' }));
app.use(cookieParser());
app.use(morgan(isProd ? 'combined' : 'dev'));

app.get('/api/health', (_req, res) => res.json({ status: 'ok', time: new Date().toISOString() }));

app.use('/api/auth', authRoutes);
app.get('/api/venue-templates', listTemplates);
app.get('/api/venues', listVenues);
app.use('/api/events', eventsRoutes);
app.use('/api/orders', ordersRoutes);
app.get('/api/me/tickets', requireAuth, requireBuyer, myTickets);
app.use('/api/organizer', organizerRoutes);
app.use('/api/checkin', checkinRoutes);
app.use('/api/admin', adminRoutes);

app.use(notFoundHandler);
app.use(errorHandler);
