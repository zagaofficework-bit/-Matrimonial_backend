const Message = require('../models/Message');
const Conversation = require('../models/Conversation');
const ApiError = require('../utils/ApiError');


// =====================================================
// GET CONVERSATION MESSAGES
// =====================================================

async function getConversationMessages(
  conversationId,
  userId,
  { page = 1, limit = 20 } = {}
) {
  const conversation = await Conversation.findById(conversationId);

  if (!conversation) {
    throw new ApiError(
      404,
      'Conversation nahi mili.',
      'CONVERSATION_NOT_FOUND'
    );
  }

  const isParticipant = conversation.participants.some(
    (p) => p.toString() === userId.toString()
  );

  if (!isParticipant) {
    throw new ApiError(
      403,
      'Ye conversation aapki nahi hai.',
      'FORBIDDEN'
    );
  }

  const skip = (page - 1) * limit;

  const [messages, total] = await Promise.all([
    Message.find({
      conversation: conversationId
    })
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .populate('sender', 'name'),

    Message.countDocuments({
      conversation: conversationId
    })
  ]);

  return {
    messages: messages.reverse(),

    pagination: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit)
    }
  };
}


// =====================================================
// CREATE NEW MESSAGE
// =====================================================

async function createMessage(
  conversationId,
  senderId,
  text
) {
  const conversation = await Conversation.findById(
    conversationId
  );

  if (!conversation) {
    throw new ApiError(
      404,
      'Conversation nahi mili.',
      'CONVERSATION_NOT_FOUND'
    );
  }

  const isParticipant = conversation.participants.some(
    (p) => p.toString() === senderId.toString()
  );

  if (!isParticipant) {
    throw new ApiError(
      403,
      'Ye conversation aapki nahi hai.',
      'FORBIDDEN'
    );
  }

  const message = await Message.create({
    conversation: conversationId,
    sender: senderId,
    text
  });

  // Conversation ka last message update
  conversation.lastMessageAt = message.createdAt;
  conversation.lastMessageText = text;

  await conversation.save();

  return message.populate('sender', 'name');
}


// =====================================================
// MARK MESSAGE AS READ
// =====================================================

async function markMessageAsRead(
  messageId,
  userId
) {
  const message = await Message.findById(messageId);

  if (!message) {
    throw new ApiError(
      404,
      'Message nahi mila.',
      'MESSAGE_NOT_FOUND'
    );
  }

  const conversation = await Conversation.findById(
    message.conversation
  );

  if (!conversation) {
    throw new ApiError(
      404,
      'Conversation nahi mili.',
      'CONVERSATION_NOT_FOUND'
    );
  }

  // Check user conversation ka participant hai
  const isParticipant = conversation.participants.some(
    (p) => p.toString() === userId.toString()
  );

  if (!isParticipant) {
    throw new ApiError(
      403,
      'Ye conversation aapki nahi hai.',
      'FORBIDDEN'
    );
  }

  // Sender apne message ko read nahi kar sakta
  if (
    message.sender.toString() ===
    userId.toString()
  ) {
    throw new ApiError(
      400,
      'Apna message read nahi kar sakte.',
      'INVALID_READER'
    );
  }

  // Sirf unread message ko read mark karo
  if (!message.readAt) {
    message.readAt = new Date();

    await message.save();
  }

  return message.populate('sender', 'name');
}


// =====================================================
// EXPORTS
// =====================================================

module.exports = {
  getConversationMessages,
  createMessage,
  markMessageAsRead
};