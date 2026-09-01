const express = require('express');
const controller = require('../controllers/successStory.controller');
const validate = require('../middlewares/validate');
const { protect } = require('../middlewares/auth.middleware');
const storyUpload = require('../middlewares/storyUpload.middleware');
const {
  storyIdSchema,
  userIdSchema,
  listQuerySchema,
  createStorySchema,
  updateStorySchema
} = require('../validators/successStory.validator');

const router = express.Router();

// Literal paths pehle - '/:id' wildcard ke neeche na aa jayein isliye.
router.get('/featured', protect, controller.getFeaturedStories);
router.get('/mine', protect, controller.getMyStories);
router.get('/user/:userId', protect, validate(userIdSchema, 'params'), controller.getStoriesByUserId);

router.get('/', protect, validate(listQuerySchema, 'query'), controller.listStories);
router.post(
  '/',
  protect,
  storyUpload.single('image'),
  validate(createStorySchema, 'body'),
  controller.createStory
);

router.get('/:id', protect, validate(storyIdSchema, 'params'), controller.getStoryById);
router.put(
  '/:id',
  protect,
  storyUpload.single('image'),
  validate(storyIdSchema, 'params'),
  validate(updateStorySchema, 'body'),
  controller.updateStory
);

module.exports = router;
