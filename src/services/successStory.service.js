const SuccessStory = require('../models/SuccessStory');
const User = require('../models/User');
const ApiError = require('../utils/ApiError');

async function getFeaturedStories() {
  return SuccessStory.find().sort({ createdAt: -1 }).limit(3);
}

async function listStories(page, limit) {
  const skip = (page - 1) * limit;

  const [stories, total] = await Promise.all([
    SuccessStory.find().sort({ createdAt: -1 }).skip(skip).limit(limit),
    SuccessStory.countDocuments()
  ]);

  return {
    stories,
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.max(1, Math.ceil(total / limit))
    }
  };
}

async function getStoryById(id) {
  const story = await SuccessStory.findById(id).populate('partnerUserId', 'name');
  if (!story) {
    throw new ApiError(404, 'Success story nahi mili.', 'STORY_NOT_FOUND');
  }
  return story;
}

async function getMyStories(userId) {
  return SuccessStory.find({ creator: userId }).sort({ createdAt: -1 });
}

async function getStoriesByUserId(userId) {
  return SuccessStory.find({
    $or: [{ creator: userId }, { partnerUserId: userId }]
  }).sort({ createdAt: -1 });
}

async function createStory(creatorId, { coupleNames, story, storyDate, partnerEmail }, imageUrl) {
  let partnerUserId = null;
  if (partnerEmail) {
    const partner = await User.findOne({ email: partnerEmail.toLowerCase().trim() });
    if (partner) partnerUserId = partner._id;
  }

  return SuccessStory.create({
    coupleNames,
    story,
    storyDate,
    image: imageUrl || null,
    creator: creatorId,
    partnerUserId
  });
}

async function updateStory(id, userId, updates, imageUrl) {
  const story = await SuccessStory.findById(id);
  if (!story) {
    throw new ApiError(404, 'Success story nahi mili.', 'STORY_NOT_FOUND');
  }
  if (String(story.creator) !== String(userId)) {
    throw new ApiError(403, 'Aap sirf apni khud ki story edit kar sakte hain.', 'FORBIDDEN');
  }

  if (updates.coupleNames !== undefined) story.coupleNames = updates.coupleNames;
  if (updates.story !== undefined) story.story = updates.story;
  if (updates.storyDate !== undefined) story.storyDate = updates.storyDate;
  if (imageUrl) story.image = imageUrl;

  if (updates.partnerEmail !== undefined) {
    if (!updates.partnerEmail) {
      story.partnerUserId = null;
    } else {
      const partner = await User.findOne({ email: updates.partnerEmail.toLowerCase().trim() });
      story.partnerUserId = partner ? partner._id : null;
    }
  }

  await story.save();
  return story;
}

module.exports = {
  getFeaturedStories,
  listStories,
  getStoryById,
  getMyStories,
  getStoriesByUserId,
  createStory,
  updateStory
};
