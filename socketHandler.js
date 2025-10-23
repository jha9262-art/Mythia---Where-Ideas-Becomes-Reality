const User = require('../models/User');
const Chat = require('../models/Chat');
const Notification = require('../models/Notification');

// Store active socket connections
const userSockets = new Map();

module.exports = (io) => {
  io.on('connection', (socket) => {
    console.log('✅ New socket connection:', socket.id);

    // User authentication and registration
    socket.on('user:online', async (userId) => {
      try {
        userSockets.set(userId, socket.id);
        socket.userId = userId;

        // Update user online status
        await User.findByIdAndUpdate(userId, {
          isOnline: true,
          lastSeen: new Date()
        });

        // Notify friends about online status
        socket.broadcast.emit('user:status', {
          userId,
          isOnline: true
        });

        console.log(`User ${userId} is online`);
      } catch (error) {
        console.error('User online error:', error);
      }
    });

    // Join chat room
    socket.on('chat:join', (chatId) => {
      socket.join(`chat:${chatId}`);
      console.log(`Socket ${socket.id} joined chat:${chatId}`);
    });

    // Leave chat room
    socket.on('chat:leave', (chatId) => {
      socket.leave(`chat:${chatId}`);
      console.log(`Socket ${socket.id} left chat:${chatId}`);
    });

    // Send message
    socket.on('message:send', async (data) => {
      try {
        const { chatId, content, media, senderId } = data;

        const chat = await Chat.findById(chatId);
        if (!chat) return;

        const message = {
          sender: senderId,
          content,
          media: media || []
        };

        chat.messages.push(message);
        chat.lastMessageAt = new Date();
        await chat.save();

        const populatedChat = await Chat.findById(chatId)
          .populate('messages.sender', 'username fullName profilePicture');

        const newMessage = populatedChat.messages[populatedChat.messages.length - 1];

        // Emit to all participants in the chat room
        io.to(`chat:${chatId}`).emit('message:received', {
          chatId,
          message: newMessage
        });

        // Send push notification to offline users
        chat.participants.forEach(async (participantId) => {
          if (participantId.toString() !== senderId) {
            const socketId = userSockets.get(participantId.toString());
            if (socketId) {
              io.to(socketId).emit('notification:new', {
                type: 'message',
                chatId,
                sender: senderId,
                content: content || 'Sent a media file'
              });
            }
          }
        });
      } catch (error) {
        console.error('Send message error:', error);
        socket.emit('error', { message: 'Failed to send message' });
      }
    });

    // Typing indicator
    socket.on('typing:start', (data) => {
      const { chatId, userId, username } = data;
      socket.to(`chat:${chatId}`).emit('typing:update', {
        chatId,
        userId,
        username,
        isTyping: true
      });
    });

    socket.on('typing:stop', (data) => {
      const { chatId, userId } = data;
      socket.to(`chat:${chatId}`).emit('typing:update', {
        chatId,
        userId,
        isTyping: false
      });
    });

    // Video/Voice call signaling
    socket.on('call:initiate', (data) => {
      const { callerId, receiverId, callType, offer } = data;
      const receiverSocketId = userSockets.get(receiverId);
      
      if (receiverSocketId) {
        io.to(receiverSocketId).emit('call:incoming', {
          callerId,
          callType,
          offer
        });
      }
    });

    socket.on('call:answer', (data) => {
      const { callerId, answer } = data;
      const callerSocketId = userSockets.get(callerId);
      
      if (callerSocketId) {
        io.to(callerSocketId).emit('call:answered', { answer });
      }
    });

    socket.on('call:reject', (data) => {
      const { callerId } = data;
      const callerSocketId = userSockets.get(callerId);
      
      if (callerSocketId) {
        io.to(callerSocketId).emit('call:rejected');
      }
    });

    socket.on('call:end', (data) => {
      const { userId } = data;
      const userSocketId = userSockets.get(userId);
      
      if (userSocketId) {
        io.to(userSocketId).emit('call:ended');
      }
    });

    socket.on('call:ice-candidate', (data) => {
      const { userId, candidate } = data;
      const userSocketId = userSockets.get(userId);
      
      if (userSocketId) {
        io.to(userSocketId).emit('call:ice-candidate', { candidate });
      }
    });

    // Real-time notifications
    socket.on('notification:send', async (data) => {
      try {
        const { recipientId, senderId, type, postId, comment } = data;

        const notification = await Notification.create({
          recipient: recipientId,
          sender: senderId,
          type,
          post: postId,
          comment
        });

        const populatedNotification = await Notification.findById(notification._id)
          .populate('sender', 'username fullName profilePicture isVerified')
          .populate('post', 'content media');

        const recipientSocketId = userSockets.get(recipientId);
        if (recipientSocketId) {
          io.to(recipientSocketId).emit('notification:new', populatedNotification);
        }
      } catch (error) {
        console.error('Send notification error:', error);
      }
    });

    // Handle disconnection
    socket.on('disconnect', async () => {
      try {
        const userId = socket.userId;
        
        if (userId) {
          userSockets.delete(userId);

          // Update user offline status
          await User.findByIdAndUpdate(userId, {
            isOnline: false,
            lastSeen: new Date()
          });

          // Notify friends about offline status
          socket.broadcast.emit('user:status', {
            userId,
            isOnline: false,
            lastSeen: new Date()
          });

          console.log(`User ${userId} disconnected`);
        }
      } catch (error) {
        console.error('Disconnect error:', error);
      }
    });
  });
};
