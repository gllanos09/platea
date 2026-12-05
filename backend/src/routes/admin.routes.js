import { Router } from 'express';
import * as ctrl from '../controllers/admin.controller.js';
import { idParam } from '../controllers/events.controller.js';
import { requireAuth, requireRole } from '../middlewares/auth.js';
import { validate } from '../middlewares/validate.js';

const router = Router();
router.use(requireAuth, requireRole('ADMIN'));

router.get('/users', ctrl.listUsers);
router.post('/users', validate(ctrl.createUserSchema), ctrl.createUser);
router.patch('/users/:id/role', validate(idParam, 'params'), validate(ctrl.roleSchema), ctrl.changeRole);
router.get('/stats', ctrl.globalStats);

export default router;
