import { Router } from 'express';
import { verifyToken } from '../middleware/auth.middleware.js';
import {
  createInterview,
  getAllInterviews,
  getUpcomingInterviews,
  getInterviewsByApplication,
  updateInterview,
  deleteInterview,
  addQuestion,
} from '../controllers/interview.controller.js';

const router = Router();

router.post('/', verifyToken, createInterview);
router.get('/', verifyToken, getAllInterviews);
// Static routes before parameterized ones so "upcoming"/"application" aren't read as ids.
router.get('/upcoming', verifyToken, getUpcomingInterviews);
router.get('/application/:applicationId', verifyToken, getInterviewsByApplication);
router.put('/:id', verifyToken, updateInterview);
router.delete('/:id', verifyToken, deleteInterview);
router.post('/:id/questions', verifyToken, addQuestion);

export default router;
