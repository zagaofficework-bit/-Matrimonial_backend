const mongoose = require('mongoose');
const Conversation = require('../models/Conversation');
const Message = require('../models/Message');
const Match = require('../models/Match');
const User = require('../models/User');
const Profile = require('../models/Profile');
const ApiError = require('../utils/ApiError');

// Do users match hain kya (Match model - accepted interest se banta hai) -
// chat sirf matched profiles ke saath hi shuru ho sakti hai.
async function assertMatched(userAId, userBId) {
  if (String(userAId) === String(userBId)) {
    throw new ApiError(400, 'Aap khud se chat nahi kar sakte.', 'SELF_CHAT');
  }

  const match = await Match.findOne({
    $or: [
      { userA: userAId, userB: userBId },
      { userA: userBId, userB: userAId }
    ]
  });

  if (!match) {
    throw new ApiError(403, 'Chat sirf match hone ke baad hi shuru ho sakti hai.', 'NOT_MATCHED');
  }
}

function assertParticipant(conversation, userId) {
  const isParticipant = conversation.participants.some((p) => String(p) === String(userId));
  if (!isParticipant) {
    throw new ApiError(403, 'Ye conversation aapki nahi hai.', 'FORBIDDEN');
  }
}

// "Message" button click - matched user ke saath purani conversation dhundo,
// nahi mili to nayi bana do.
async function startOrGetConversation(currentUserId, otherUserId) {
  await assertMatched(currentUserId, otherUserId);

  let conversation = await Conversation.findOne({
    participants: { $all: [currentUserId, otherUserId], $size: 2 }
  });

  if (!conversation) {
    conversation = await Conversation.create({ participants: [currentUserId, otherUserId] });
  }

  return conversation;
}

// Chat page ka left panel - saari conversations, latest wali sabse upar,
// har ek ke saath doosre user ka naam/photo aur unread count.
async function getMyConversations(userId) {
  const conversations = await Conversation.find({ participants: userId })
    .sort({ lastMessageAt: -1 })
    .lean();

  if (conversations.length === 0) return [];

  const otherUserIds = conversations.map(
    (c) => c.participants.find((p) => String(p) !== String(userId))
  );

  const [users, profiles, unreadCounts] = await Promise.all([
    User.find({ _id: { $in: otherUserIds } }).select('name'),
    Profile.find({ user: { $in: otherUserIds } }).select('user photos'),
    Message.aggregate([
      {
        $match: {
          conversation: { $in: conversations.map((c) => c._id) },
          sender: { $ne: new mongoose.Types.ObjectId(userId) },
          readAt: null
        }
      },
      { $group: { _id: '$conversation', count: { $sum: 1 } } }
    ])
  ]);

  const userMap = new Map(users.map((u) => [String(u._id), u]));
  const profileMap = new Map(profiles.map((p) => [String(p.user), p]));
  const unreadMap = new Map(unreadCounts.map((u) => [String(u._id), u.count]));

  return conversations.map((conversation) => {
    const otherUserId = String(
      conversation.participants.find((p) => String(p) !== String(userId))
    );
    const otherUser = userMap.get(otherUserId) || null;
    const otherProfile = profileMap.get(otherUserId) || null;
    const primaryPhoto =
      otherProfile?.photos?.find((p) => p.isPrimary)?.url ||
      otherProfile?.photos?.[0]?.url ||
      null;

    return {
      _id: conversation._id,
      otherUser: otherUser ? { _id: otherUser._id, name: otherUser.name, photo: primaryPhoto } : null,
      lastMessage: conversation.lastMessageText,
      lastMessageAt: conversation.lastMessageAt,
      unreadCount: unreadMap.get(String(conversation._id)) || 0
    };
  });
}

// Right panel - ek conversation ki messages, purani-se-nayi order me.
async function getMessages(conversationId, userId, { before, limit = 30 } = {}) {
  const conversation = await Conversation.findById(conversationId);
  if (!conversation) {
    throw new ApiError(404, 'Conversation nahi mili.', 'CONVERSATION_NOT_FOUND');
  }
  assertParticipant(conversation, userId);

  const query = { conversation: conversationId };
  if (before) {
    query.createdAt = { $lt: new Date(before) };
  }

  const messages = await Message.find(query).sort({ createdAt: -1 }).limit(limit).lean();

  return messages.reverse();
}

// Message bhejna - Socket.IO handler aur REST fallback dono isi function ko
// use karte hain taaki logic ek hi jagah rahe.
async function sendMessage(conversationId, userId, text) {
  const conversation = await Conversation.findById(conversationId);
  if (!conversation) {
    throw new ApiError(404, 'Conversation nahi mili.', 'CONVERSATION_NOT_FOUND');
  }
  assertParticipant(conversation, userId);

  const trimmed = (text || '').trim();
  if (!trimmed) {
    throw new ApiError(400, 'Message khali nahi ho sakta.', 'EMPTY_MESSAGE');
  }

  const message = await Message.create({
    conversation: conversationId,
    sender: userId,
    text: trimmed
  });

  conversation.lastMessageText = trimmed;
  conversation.lastMessageAt = message.createdAt;
  await conversation.save();

  return message;
}

// Conversation open karte hi dusre user ke bheje messages read mark ho jaate hain.
async function markConversationRead(conversationId, userId) {
  const conversation = await Conversation.findById(conversationId);
  if (!conversation) {
    throw new ApiError(404, 'Conversation nahi mili.', 'CONVERSATION_NOT_FOUND');
  }
  assertParticipant(conversation, userId);

  await Message.updateMany(
    { conversation: conversationId, sender: { $ne: userId }, readAt: null },
    { $set: { readAt: new Date() } }
  );
}

module.exports = {
  assertMatched,
  assertParticipant,
  startOrGetConversation,
  getMyConversations,
  getMessages,
  sendMessage,
  markConversationRead
};
