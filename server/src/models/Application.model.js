import mongoose from 'mongoose';

const STATUSES = ['wishlist', 'applied', 'oa', 'interview', 'offered', 'rejected', 'withdrawn'];

const timelineEntrySchema = new mongoose.Schema(
  {
    status: String,
    date: { type: Date, default: Date.now },
    note: { type: String, default: '' },
  },
  { _id: false }
);

const applicationSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    company: { type: String, required: true, trim: true, maxlength: 100 },
    role: { type: String, required: true, trim: true, maxlength: 100 },
    status: {
      type: String,
      required: true,
      enum: STATUSES,
      default: 'wishlist',
    },
    type: {
      type: String,
      enum: ['fulltime', 'internship', 'contract'],
      default: 'fulltime',
    },
    location: { type: String, trim: true, default: '' },
    salary: { type: String, trim: true, default: '' },
    jobUrl: { type: String, trim: true, default: '' },
    notes: { type: String, maxlength: 2000, default: '' },
    appliedDate: { type: Date },
    deadlineDate: { type: Date },
    timeline: [timelineEntrySchema],
  },
  { timestamps: true }
);

applicationSchema.index({ userId: 1, status: 1 });
applicationSchema.index({ userId: 1, createdAt: -1 });

// Safety net: when status changes, record it on the timeline. Guarded against
// duplicates so it does not double up on entries the controllers already push.
applicationSchema.pre('save', function (next) {
  if (this.isModified('status')) {
    const last = this.timeline[this.timeline.length - 1];
    if (!last || last.status !== this.status) {
      this.timeline.push({ status: this.status, date: new Date(), note: '' });
    }
  }
  next();
});

const Application = mongoose.model('Application', applicationSchema);

export default Application;
