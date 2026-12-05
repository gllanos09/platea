import { Router } from 'express';
import * as booking from '../controllers/booking.controller.js';
import * as ctrl from '../controllers/events.controller.js';
import { optionalAuth, requireAuth, requireBuyer, requireRole } from '../middlewares/auth.js';
import { holdLimiter } from '../middlewares/rateLimit.js';
import { validate } from '../middlewares/validate.js';

const router = Router();
const organizer = [requireAuth, requireRole('ORGANIZER', 'ADMIN')];
const withId = validate(ctrl.idParam, 'params');

// Público
router.get('/', ctrl.listPublished);
router.get('/:id/seats', withId, optionalAuth, ctrl.getSeats);
router.get('/:slug', optionalAuth, ctrl.getBySlug);

// Organizador
router.post('/', ...organizer, validate(ctrl.createEventSchema), ctrl.create);
router.patch('/:id', ...organizer, withId, validate(ctrl.updateEventSchema), ctrl.update);
router.post('/:id/publish', ...organizer, withId, ctrl.publish);
router.post('/:id/unpublish', ...organizer, withId, ctrl.unpublish);
router.delete('/:id', ...organizer, withId, ctrl.remove);

// Reservas (cualquier usuario autenticado puede comprar)
router.post('/:id/holds', requireAuth, requireBuyer, holdLimiter, withId, validate(booking.holdSchema), booking.hold);
router.delete('/:id/holds', requireAuth, requireBuyer, withId, validate(booking.releaseSchema), booking.release);

export default router;
