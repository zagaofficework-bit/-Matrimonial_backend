const asyncHandler = require('../utils/asyncHandler');
const { sendSuccess } = require('../utils/ApiResponse');
const conversationService = require('../services/conversation.service');

// GET /api/chat/conversations - chat page's left panel
const listConversations = asyncHandler(async (req, res) => {
  const conversations = await conversationService.getMyConversations(req.user._id);
  return sendSuccess(res, 200, 'Conversations fetched.', { conversations });
});

// POST /api/chat/conversations/:userId - PublicProfile ke "Message" button
// is called from; opens/creates a conversation with the matched profile.
const startConversation = asyncHandler(async (req, res) => {
  const conversation = await conversationService.startOrGetConversation(req.user._id, req.params.userId);
  return sendSuccess(res, 200, 'Conversation is ready.', { conversation });
});

// GET /api/chat/conversations/:id/messages - right panel history
const getMessages = asyncHandler(async (req, res) => {
  const { before, limit } = req.validatedQuery || {};
  const messages = await conversationService.getMessages(req.params.id, req.user._id, { before, limit });
  return sendSuccess(res, 200, 'Messages fetched.', { messages });
});

// POST /api/chat/conversations/:id/messages - REST fallback,
// so a message can still be sent even if Socket.IO is down.
const sendMessage = asyncHandler(async (req, res) => {
  const message = await conversationService.sendMessage(req.params.id, req.user._id, req.body.text);

  const { getIO } = require('../sockets');
  try {
    const io = getIO();
    io.to(`conversation:${req.params.id}`).emit('chat:message', {
      ...message.toObject(),
      conversation: req.params.id
    });
  } catch (err) {
    // Socket.IO hasn't been initialized yet (or is down) - the REST response
    // should still go through fine, so we just ignore this here.
  }

  return sendSuccess(res, 201, 'Message sent.', { message });
});

// PATCH /api/chat/conversations/:id/read - conversation open hote hi
const markConversationRead = asyncHandler(async (req, res) => {
  await conversationService.markConversationRead(req.params.id, req.user._id);
  return sendSuccess(res, 200, 'Conversation marked as read.', {});
});

module.exports = { listConversations, startConversation, getMessages, sendMessage, markConversationRead };