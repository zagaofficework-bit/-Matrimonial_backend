const mongoose = require('mongoose');

const { Schema } = mongoose;

// User ne kisi profile ko "save"/bookmark kiya hai (baad me dekhne ke liye,
// koi interest/connect commitment nahi - sirf ek personal shortlist).
const savedProfileSchema = new Schema(
  {
    user: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    profile: { type: Schema.Types.ObjectId, ref: 'Profile', required: true, index: true }
  },
  { timestamps: true }
);

// Ek user ek profile ko sirf ek hi baar save kar sakta hai
savedProfileSchema.index({ user: 1, profile: 1 }, { unique: true });

const SavedProfile = mongoose.model('SavedProfile', savedProfileSchema);
module.exports = SavedProfile;
