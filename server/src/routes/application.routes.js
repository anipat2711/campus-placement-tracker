import { Router } from 'express';
import { verifyToken } from '../middleware/auth.middleware.js';
import {
  createApplication,
  getApplications,
  getApplicationStats,
  getApplicationById,
  updateApplication,
  deleteApplication,
} from '../controllers/application.controller.js';

const router = Router();

router.post('/', verifyToken, createApplication);
router.get('/', verifyToken, getApplications);
// /stats must be declared before /:id so Express doesn't match "stats" as an id.
router.get('/stats', verifyToken, getApplicationStats);
router.get('/:id', verifyToken, getApplicationById);
router.put('/:id', verifyToken, updateApplication);
router.delete('/:id', verifyToken, deleteApplication);

export default router;
