const mongoose = require('mongoose');

const { Schema } = mongoose;

// A user has "saved"/bookmarked a profile (to view later,
// no interest/connect commitment involved - just a personal shortlist).
const savedProfileSchema = new Schema(
  {
    user: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    profile: { type: Schema.Types.ObjectId, ref: 'Profile', required: true, index: true }
  },
  { timestamps: true }
);

// A user can only save a profile once
savedProfileSchema.index({ user: 1, profile: 1 }, { unique: true });

const SavedProfile = mongoose.model('SavedProfile', savedProfileSchema);
module.exports = SavedProfile;