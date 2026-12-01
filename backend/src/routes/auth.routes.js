import { Router } from 'express';
import * as ctrl from '../controllers/auth.controller.js';
import { optionalAuth, requireAuth } from '../middlewares/auth.js';
import { loginLimiter, registerLimiter } from '../middlewares/rateLimit.js';
import { validate } from '../middlewares/validate.js';

const router = Router();

router.post('/register', registerLimiter, validate(ctrl.registerSchema), ctrl.register);
router.post('/login', loginLimiter, validate(ctrl.loginSchema), ctrl.login);
router.post('/logout', ctrl.logout);
router.get('/me', requireAuth, ctrl.me);
router.get('/session', optionalAuth, ctrl.session);

export default router;
