const mongoose = require('mongoose');

const analyticsSchema = new mongoose.Schema(
  {
    portfolioId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Portfolio',
      required: true,
      unique: true,
      index: true,
    },
    views: { type: Number, default: 0 },
    uniqueVisitors: { type: Number, default: 0 },
    lastViewedAt: { type: Date, default: null },
    dailyViews: [
      {
        date: { type: String },
        views: { type: Number, default: 0 },
      },
    ],
    visitorFingerprints: {
      type: [String],
      default: [],
      select: false,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Analytics', analyticsSchema);
