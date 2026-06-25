import { Router } from 'express';
import { verifyToken } from '../middleware/auth.middleware.js';
import {
  optIn,
  optOut,
  refreshMyStats,
  getLeaderboard,
  getMyRank,
} from '../controllers/leaderboard.controller.js';

const router = Router();

router.post('/opt-in', verifyToken, optIn);
router.delete('/opt-out', verifyToken, optOut);
router.put('/refresh', verifyToken, refreshMyStats);
router.get('/', verifyToken, getLeaderboard);
router.get('/my-rank', verifyToken, getMyRank);

export default router;
