import { analyzeResume } from '../services/resume.service.js';
import ResumeAnalysis from '../models/ResumeAnalysis.model.js';

const MAX_FILE_SIZE = 5 * 1024 * 1024;

export async function analyzeResumeHandler(req, res) {
  if (!req.file) {
    return res.status(400).json({ success: false, message: 'No PDF file uploaded' });
  }
  if (req.file.mimetype !== 'application/pdf') {
    return res.status(400).json({ success: false, message: 'Only PDF files are accepted' });
  }
  if (req.file.size > MAX_FILE_SIZE) {
    return res.status(400).json({ success: false, message: 'File size must be under 5MB' });
  }

  const result = await analyzeResume(req.file.buffer);

  const savedDoc = await ResumeAnalysis.create({
    userId: req.user.id,
    ...result,
  });

  return res.status(200).json({ success: true, data: savedDoc });
}

export async function getLatestResume(req, res) {
  const doc = await ResumeAnalysis.findOne({ userId: req.user.id }).sort({ createdAt: -1 });

  if (!doc) {
    return res.status(404).json({ success: false, message: 'No resume analysis found' });
  }

  return res.status(200).json({ success: true, data: doc });
}

export async function getResumeHistory(req, res) {
  const docs = await ResumeAnalysis.find({ userId: req.user.id })
    .sort({ createdAt: -1 })
    .limit(10)
    .select('atsScore createdAt skills');

  return res.status(200).json({ success: true, data: docs });
}
