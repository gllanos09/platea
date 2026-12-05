import { Router } from 'express';
import * as ctrl from '../controllers/booking.controller.js';
import { idParam } from '../controllers/events.controller.js';
import { requireAuth, requireBuyer } from '../middlewares/auth.js';
import { validate } from '../middlewares/validate.js';

const router = Router();
router.use(requireAuth);

router.post('/', requireBuyer, validate(ctrl.createOrderSchema), ctrl.createOrderCtrl);
router.get('/:id', validate(idParam, 'params'), ctrl.getOrder);
router.post('/:id/pay', requireBuyer, validate(idParam, 'params'), validate(ctrl.paySchema), ctrl.pay);

export default router;
