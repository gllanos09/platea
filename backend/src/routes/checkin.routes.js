import { Router } from 'express';
import * as ctrl from '../controllers/checkin.controller.js';
import { requireAuth, requireRole } from '../middlewares/auth.js';
import { validate } from '../middlewares/validate.js';

// Módulo de puerta: separado del panel para que el personal no vea ventas ni ingresos.
const router = Router();
router.use(requireAuth, requireRole('STAFF', 'ORGANIZER', 'ADMIN'));

router.post('/:code', validate(ctrl.codeParam, 'params'), ctrl.checkIn);

export default router;
