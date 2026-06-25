import { Router } from 'express';
import { verifyToken } from '../middleware/auth.middleware.js';
import { getAnalytics } from '../controllers/analytics.controller.js';

const router = Router();

router.get('/', verifyToken, getAnalytics);

export default router;
