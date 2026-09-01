const asyncHandler = require('../utils/asyncHandler');
const { sendSuccess } = require('../utils/ApiResponse');
const conversationService = require('../services/conversation.service');

// GET /api/chat/conversations - chat page ka left panel
const listConversations = asyncHandler(async (req, res) => {
  const conversations = await conversationService.getMyConversations(req.user._id);
  return sendSuccess(res, 200, 'Conversations mil gaye.', { conversations });
});

// POST /api/chat/conversations/:userId - PublicProfile ke "Message" button
// se call hota hai; matched profile ke saath conversation khol/bana deta hai.
const startConversation = asyncHandler(async (req, res) => {
  const conversation = await conversationService.startOrGetConversation(req.user._id, req.params.userId);
  return sendSuccess(res, 200, 'Conversation ready hai.', { conversation });
});

// GET /api/chat/conversations/:id/messages - right panel history
const getMessages = asyncHandler(async (req, res) => {
  const { before, limit } = req.validatedQuery || {};
  const messages = await conversationService.getMessages(req.params.id, req.user._id, { before, limit });
  return sendSuccess(res, 200, 'Messages mil gaye.', { messages });
});

// POST /api/chat/conversations/:id/messages - REST fallback,
// Socket.IO down ho tab bhi message bhej sake.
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
    // Socket.IO abhi initialize nahi hua (ya down hai) - REST response
    // to phir bhi sahi jaana chahiye, isliye yahan sirf ignore karte hain.
  }

  return sendSuccess(res, 201, 'Message bhej diya gaya.', { message });
});

// PATCH /api/chat/conversations/:id/read - conversation open hote hi
const markConversationRead = asyncHandler(async (req, res) => {
  await conversationService.markConversationRead(req.params.id, req.user._id);
  return sendSuccess(res, 200, 'Conversation read mark ho gayi.', {});
});

module.exports = { listConversations, startConversation, getMessages, sendMessage, markConversationRead };
