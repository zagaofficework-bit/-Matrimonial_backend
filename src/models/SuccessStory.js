const mongoose = require('mongoose');

const successStorySchema = new mongoose.Schema(
  {
    coupleNames: { type: String, required: true, trim: true },
    story: { type: String, required: true, trim: true },
    storyDate: { type: Date, required: true },
    image: { type: String, default: null },

    // Story submit karne wala member - sirf yehi user ise edit kar sakta hai.
    creator: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },

    // Optional: partnerEmail se resolve hua account, agar exist karta ho.
    // Is user ki profile pe bhi ye story dikhti hai.
    partnerUserId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null }
  },
  { timestamps: true }
);

successStorySchema.index({ createdAt: -1 });
successStorySchema.index({ creator: 1 });
successStorySchema.index({ partnerUserId: 1 });

module.exports = mongoose.model('SuccessStory', successStorySchema);
