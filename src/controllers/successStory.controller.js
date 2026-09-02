const asyncHandler = require('../utils/asyncHandler');
const { sendSuccess } = require('../utils/ApiResponse');
const successStoryService = require('../services/successStory.service');

const getFeaturedStories = asyncHandler(async (req, res) => {
  const stories = await successStoryService.getFeaturedStories();
  return sendSuccess(res, 200, 'Featured stories fetched.', { stories });
});

const listStories = asyncHandler(async (req, res) => {
  const { page, limit } = req.validatedQuery;
  const result = await successStoryService.listStories(page, limit);
  return sendSuccess(res, 200, 'Stories fetched.', result);
});

const getStoryById = asyncHandler(async (req, res) => {
  const story = await successStoryService.getStoryById(req.params.id);
  return sendSuccess(res, 200, 'Story fetched.', { story });
});

const getMyStories = asyncHandler(async (req, res) => {
  const stories = await successStoryService.getMyStories(req.user._id);
  return sendSuccess(res, 200, 'Your stories fetched.', { stories });
});

const getStoriesByUserId = asyncHandler(async (req, res) => {
  const stories = await successStoryService.getStoriesByUserId(req.params.userId);
  return sendSuccess(res, 200, 'Stories fetched.', { stories });
});

const createStory = asyncHandler(async (req, res) => {
  const imageUrl = req.file ? req.file.path : null;
  const story = await successStoryService.createStory(req.user._id, req.body, imageUrl);
  return sendSuccess(res, 201, 'Story shared.', { story });
});

const updateStory = asyncHandler(async (req, res) => {
  const imageUrl = req.file ? req.file.path : null;
  const story = await successStoryService.updateStory(req.params.id, req.user._id, req.body, imageUrl);
  return sendSuccess(res, 200, 'Story updated.', { story });
});

module.exports = {
  getFeaturedStories, listStories, getStoryById, getMyStories,
  getStoriesByUserId, createStory, updateStory
};