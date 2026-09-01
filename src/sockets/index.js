const { Server } = require('socket.io');

const env = require('../config/env');
const User = require('../models/User');

const { verifyAccessToken } = require('../services/token.service');
const conversationService = require('../services/conversation.service');

let io;

// Socket.IO connect hote hi JWT verify karta hai - jaise REST me
// auth.middleware.js karta hai, waise hi yahan bhi. Bina valid token ke
// connection allow nahi hota.
async function socketAuth(socket, next) {
  try {
    const authHeader = socket.handshake.headers?.authorization || '';
    const [scheme, headerToken] = authHeader.split(' ');

    const token =
      socket.handshake.auth?.token ||
      socket.handshake.query?.token ||
      (scheme === 'Bearer' ? headerToken : null);

    if (!token) {
      return next(new Error('UNAUTHORIZED: Token nahi mila.'));
    }

    const payload = verifyAccessToken(token);
    const user = await User.findById(payload.sub).select('name');

    if (!user) {
      return next(new Error('UNAUTHORIZED: User exist nahi karta.'));
    }

    socket.userId = String(user._id);
    socket.userName = user.name;
    return next();
  } catch (err) {
    return next(new Error('UNAUTHORIZED: Invalid ya expired token.'));
  }
}

function initSocket(httpServer) {
  io = new Server(httpServer, {
    cors: {
      origin: env.clientUrl,
      credentials: true
    }
  });

  io.use(socketAuth);

  io.on('connection', (socket) => {
    console.log(`[socket] Naya connection: ${socket.id} (User: ${socket.userName})`);

    // Har user apne personal room me hota hai - naya message aane pe (chahe
    // wo conversation abhi open na ho) chat list update karne ke liye.
    socket.join(`user:${socket.userId}`);

    // Chat page ek conversation open karte hi uska room join kar leta hai.
    socket.on('chat:join', (conversationId) => {
      if (conversationId) socket.join(`conversation:${conversationId}`);
    });

    socket.on('chat:leave', (conversationId) => {
      if (conversationId) socket.leave(`conversation:${conversationId}`);
    });

    // Naya message - DB me save karke conversation room (right panel) aur
    // dusre user ki personal room (left panel list update) dono me bhejta hai.
    socket.on('chat:message', async ({ conversationId, text }, callback) => {
      try {
        const message = await conversationService.sendMessage(conversationId, socket.userId, text);
        const payload = { ...message.toObject(), conversation: conversationId };

        io.to(`conversation:${conversationId}`).emit('chat:message', payload);

        const myConversations = await conversationService.getMyConversations(socket.userId);
        const summary = myConversations.find((c) => String(c._id) === String(conversationId));
        if (summary?.otherUser?._id) {
          io.to(`user:${summary.otherUser._id}`).emit('chat:conversation-updated', summary);
        }

        if (typeof callback === 'function') callback({ success: true, message: payload });
      } catch (err) {
        if (typeof callback === 'function') {
          callback({ success: false, message: err.message || 'Message bhej nahi paya.' });
        }
      }
    });

    // Typing indicator - "typing..." dikhane ke liye
    socket.on('chat:typing', ({ conversationId, isTyping }) => {
      if (!conversationId) return;
      socket.to(`conversation:${conversationId}`).emit('chat:typing', {
        conversationId,
        userId: socket.userId,
        isTyping: !!isTyping
      });
    });

    socket.on('disconnect', () => {
      console.log(`[socket] Disconnect ho gaya: ${socket.id}`);
    });
  });

  return io;
}

function getIO() {
  if (!io) {
    throw new Error('Socket.IO abhi initialize nahi hua hai.');
  }
  return io;
}

module.exports = {
  initSocket,
  getIO
};
