const mongoose = require('mongoose');

const successStorySchema = new mongoose.Schema(
  {
    coupleNames: { type: String, required: true, trim: true },
    story: { type: String, required: true, trim: true },
    storyDate: { type: Date, required: true },
    image: { type: String, default: null },

    // The member who submitted the story - only this user can edit it.
    creator: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },

    // Optional: account resolved from partnerEmail, if it exists.
    // This story also shows up on this user's profile.
    partnerUserId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null }
  },
  { timestamps: true }
);

successStorySchema.index({ createdAt: -1 });
successStorySchema.index({ creator: 1 });
successStorySchema.index({ partnerUserId: 1 });

module.exports = mongoose.model('SuccessStory', successStorySchema);