import mongoose from 'mongoose';

const leaderboardEntrySchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      unique: true,
    },
    displayName: { type: String, required: true, trim: true, maxlength: 30 },
    isAnonymous: { type: Boolean, default: false },
    totalApplications: { type: Number, default: 0 },
    totalInterviews: { type: Number, default: 0 },
    totalOffers: { type: Number, default: 0 },
    totalRejections: { type: Number, default: 0 },
    offerRate: { type: Number, default: 0 },
    topCompanies: [String],
    lastUpdated: { type: Date, default: Date.now },
    isOptedIn: { type: Boolean, default: true },
  },
  { timestamps: true }
);

const LeaderboardEntry = mongoose.model('LeaderboardEntry', leaderboardEntrySchema);

export default LeaderboardEntry;
