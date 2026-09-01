const express = require('express');
const controller = require('../controllers/conversation.controller');
const validate = require('../middlewares/validate');
const { protect } = require('../middlewares/auth.middleware');
const {
  userIdParamSchema,
  conversationIdParamSchema,
  messagesQuerySchema,
  sendMessageSchema
} = require('../validators/conversation.validator');

const router = express.Router();

router.get('/conversations', protect, controller.listConversations);
router.post('/conversations/:userId', protect, validate(userIdParamSchema, 'params'), controller.startConversation);
router.get(
  '/conversations/:id/messages',
  protect,
  validate(conversationIdParamSchema, 'params'),
  validate(messagesQuerySchema, 'query'),
  controller.getMessages
);
router.post(
  '/conversations/:id/messages',
  protect,
  validate(conversationIdParamSchema, 'params'),
  validate(sendMessageSchema),
  controller.sendMessage
);
router.patch(
  '/conversations/:id/read',
  protect,
  validate(conversationIdParamSchema, 'params'),
  controller.markConversationRead
);

module.exports = router;
