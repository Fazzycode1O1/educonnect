const jwt = require('jsonwebtoken');
const Message = require('../models/Message');
const Notification = require('../models/Notification');

// Authenticate socket via token in handshake
const authenticateSocket = (socket, next) => {
  const token = socket.handshake.auth?.token || socket.handshake.query?.token;
  if (!token) return next(new Error('Authentication required.'));
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    socket.userId = decoded.id;
    next();
  } catch {
    next(new Error('Invalid token.'));
  }
};

module.exports = (io) => {
  io.use(authenticateSocket);

  io.on('connection', (socket) => {
    console.log(`Socket connected: ${socket.id} | user: ${socket.userId}`);

    // Join a chat room
    socket.on('joinRoom', (roomId) => {
      socket.join(roomId);
      socket.currentRoom = roomId;
      socket.to(roomId).emit('userJoined', { userId: socket.userId, roomId });
    });

    // Leave a chat room
    socket.on('leaveRoom', (roomId) => {
      socket.leave(roomId);
      socket.to(roomId).emit('userLeft', { userId: socket.userId, roomId });
    });

    // Send a message to a room
    socket.on('sendMessage', async ({ roomId, content, type = 'text' }) => {
      if (!roomId || !content) return;

      try {
        const message = await Message.create({
          roomId,
          senderId: socket.userId,
          content,
          type,
          readBy: [socket.userId],
        });

        const populated = await message.populate('senderId', 'name profileImage');

        // Broadcast to everyone in the room including sender
        io.to(roomId).emit('receiveMessage', populated);
      } catch (err) {
        socket.emit('error', { message: 'Failed to save message.' });
      }
    });

    // Typing indicator
    socket.on('typing', ({ roomId }) => {
      if (!roomId) return;
      socket.to(roomId).emit('typing', { userId: socket.userId, roomId });
    });

    socket.on('stopTyping', ({ roomId }) => {
      if (!roomId) return;
      socket.to(roomId).emit('stopTyping', { userId: socket.userId, roomId });
    });

    // Send a notification to a specific user
    socket.on('notification', async ({ targetUserId, message, type = 'info', link = '' }) => {
      if (!targetUserId || !message) return;

      try {
        const notif = await Notification.create({
          userId: targetUserId,
          message,
          type,
          link,
        });

        // Emit to target user if online (room = userId)
        io.to(targetUserId).emit('notification', notif);
      } catch (err) {
        socket.emit('error', { message: 'Failed to send notification.' });
      }
    });

    socket.on('disconnect', () => {
      console.log(`Socket disconnected: ${socket.id} | user: ${socket.userId}`);
    });
  });
};
