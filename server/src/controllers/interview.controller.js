import Interview from '../models/Interview.model.js';
import Application from '../models/Application.model.js';

// Fields a client is allowed to update directly.
const UPDATABLE_FIELDS = [
  'roundNumber',
  'roundType',
  'scheduledDate',
  'duration',
  'mode',
  'platform',
  'questions',
  'prepNotes',
  'feedback',
  'outcome',
];

export async function createInterview(req, res) {
  const { applicationId, roundNumber, roundType } = req.body;

  if (!applicationId || roundNumber === undefined || !roundType) {
    return res.status(400).json({
      success: false,
      message: 'applicationId, roundNumber, and roundType are required',
    });
  }

  // Ensure the application exists and belongs to the requesting user.
  const application = await Application.findOne({ _id: applicationId, userId: req.user.id });
  if (!application) {
    return res.status(403).json({
      success: false,
      message: 'You do not have access to this application',
    });
  }

  const interview = await Interview.create({ ...req.body, userId: req.user.id });

  return res.status(201).json({ success: true, data: interview });
}

export async function getInterviewsByApplication(req, res) {
  const docs = await Interview.find({
    applicationId: req.params.applicationId,
    userId: req.user.id,
  }).sort({ roundNumber: 1 });

  return res.status(200).json({ success: true, data: docs });
}

export async function getAllInterviews(req, res) {
  const docs = await Interview.find({ userId: req.user.id })
    .sort({ scheduledDate: -1 })
    .populate('applicationId', 'company role');

  return res.status(200).json({ success: true, data: docs });
}

export async function getUpcomingInterviews(req, res) {
  const docs = await Interview.find({
    userId: req.user.id,
    scheduledDate: { $gte: new Date() },
    outcome: 'pending',
  })
    .sort({ scheduledDate: 1 })
    .limit(10)
    .populate('applicationId', 'company role');

  return res.status(200).json({ success: true, data: docs });
}

export async function updateInterview(req, res) {
  const interview = await Interview.findOne({ _id: req.params.id, userId: req.user.id });
  if (!interview) {
    return res.status(404).json({ success: false, message: 'Interview not found' });
  }

  for (const field of UPDATABLE_FIELDS) {
    if (req.body[field] !== undefined) {
      interview[field] = req.body[field];
    }
  }

  const updated = await interview.save();

  return res.status(200).json({ success: true, data: updated });
}

export async function deleteInterview(req, res) {
  const interview = await Interview.findOneAndDelete({ _id: req.params.id, userId: req.user.id });
  if (!interview) {
    return res.status(404).json({ success: false, message: 'Interview not found' });
  }

  return res.status(200).json({ success: true, message: 'Interview deleted' });
}

export async function addQuestion(req, res) {
  const interview = await Interview.findOne({ _id: req.params.id, userId: req.user.id });
  if (!interview) {
    return res.status(404).json({ success: false, message: 'Interview not found' });
  }

  const { question, topic, difficulty, yourAnswer } = req.body;
  interview.questions.push({ question, topic, difficulty, yourAnswer });

  const updated = await interview.save();

  return res.status(200).json({ success: true, data: updated });
}
