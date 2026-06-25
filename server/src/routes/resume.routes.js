import { Router } from 'express';
import multer from 'multer';
import { verifyToken } from '../middleware/auth.middleware.js';
import {
  analyzeResumeHandler,
  getLatestResume,
  getResumeHistory,
} from '../controllers/resume.controller.js';

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024 },
});

const router = Router();

router.post('/analyze', verifyToken, upload.single('resume'), analyzeResumeHandler);
router.get('/latest', verifyToken, getLatestResume);
router.get('/history', verifyToken, getResumeHistory);

export default router;
