import mongoose from 'mongoose';

const questionSchema = new mongoose.Schema(
  {
    question: { type: String, required: true },
    topic: { type: String, default: '' },
    difficulty: { type: String, enum: ['easy', 'medium', 'hard'], default: 'medium' },
    yourAnswer: { type: String, default: '' },
  },
  { _id: false }
);

const interviewSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    applicationId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Application',
      required: true,
      index: true,
    },
    roundNumber: { type: Number, required: true, min: 1, max: 20 },
    roundType: {
      type: String,
      required: true,
      enum: ['phone', 'technical', 'dsa', 'system_design', 'hr', 'behavioral', 'group_discussion'],
    },
    scheduledDate: { type: Date },
    duration: { type: Number, min: 0, max: 480, default: 60 },
    mode: { type: String, enum: ['online', 'onsite'], default: 'online' },
    platform: { type: String, trim: true, default: '' },
    questions: [questionSchema],
    prepNotes: { type: String, maxlength: 5000, default: '' },
    feedback: { type: String, maxlength: 2000, default: '' },
    outcome: {
      type: String,
      enum: ['pending', 'passed', 'failed', 'waiting'],
      default: 'pending',
    },
  },
  { timestamps: true }
);

interviewSchema.index({ userId: 1, applicationId: 1 });
interviewSchema.index({ scheduledDate: 1 });

const Interview = mongoose.model('Interview', interviewSchema);

export default Interview;
