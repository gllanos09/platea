import { Router } from 'express';
import { idParam } from '../controllers/events.controller.js';
import * as ctrl from '../controllers/organizer.controller.js';
import { requireAuth, requireRole } from '../middlewares/auth.js';
import { validate } from '../middlewares/validate.js';

const router = Router();
router.use(requireAuth, requireRole('ORGANIZER', 'ADMIN'));

router.get('/events', ctrl.myEvents);
router.get('/events/:id/stats', validate(idParam, 'params'), ctrl.eventStats);
router.get('/staff', ctrl.listStaff);
router.post('/staff', validate(ctrl.staffSchema), ctrl.createStaff);
router.delete('/staff/:id', validate(idParam, 'params'), ctrl.deleteStaff);

export default router;
