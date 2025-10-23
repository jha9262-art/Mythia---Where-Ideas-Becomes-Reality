const express = require('express');
const router = express.Router();
const Chat = require('../models/Chat');
const User = require('../models/User');
const auth = require('../middleware/auth');

// @route   GET /api/chat
// @desc    Get all chats for user
// @access  Private
router.get('/', auth, async (req, res) => {
  try {
    const chats = await Chat.find({
      participants: req.userId
    })
    .populate('participants', 'username fullName profilePicture isOnline lastSeen')
    .populate('groupAdmin', 'username fullName profilePicture')
    .populate({
      path: 'messages',
      options: { sort: { createdAt: -1 }, limit: 1 },
      populate: { path: 'sender', select: 'username fullName profilePicture' }
    })
    .sort({ lastMessageAt: -1 });

    res.json({ success: true, chats });
  } catch (error) {
    console.error('Get chats error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// @route   POST /api/chat
// @desc    Create or get existing chat
// @access  Private
router.post('/', auth, async (req, res) => {
  try {
    const { participantId, isGroupChat, groupName, participantIds } = req.body;

    if (isGroupChat) {
      // Create group chat
      if (!participantIds || participantIds.length < 2) {
        return res.status(400).json({ 
          success: false, 
          message: 'Group chat requires at least 2 participants' 
        });
      }

      const chat = new Chat({
        participants: [req.userId, ...participantIds],
        isGroupChat: true,
        groupName: groupName || 'New Group',
        groupAdmin: req.userId
      });

      await chat.save();
      
      const populatedChat = await Chat.findById(chat._id)
        .populate('participants', 'username fullName profilePicture isOnline')
        .populate('groupAdmin', 'username fullName profilePicture');

      res.status(201).json({ success: true, chat: populatedChat });
    } else {
      // Create or get 1-on-1 chat
      if (!participantId) {
        return res.status(400).json({ 
          success: false, 
          message: 'Participant ID is required' 
        });
      }

      // Check if chat already exists
      let chat = await Chat.findOne({
        isGroupChat: false,
        participants: { $all: [req.userId, participantId], $size: 2 }
      })
      .populate('participants', 'username fullName profilePicture isOnline lastSeen');

      if (!chat) {
        // Create new chat
        chat = new Chat({
          participants: [req.userId, participantId],
          isGroupChat: false
        });

        await chat.save();
        
        chat = await Chat.findById(chat._id)
          .populate('participants', 'username fullName profilePicture isOnline lastSeen');
      }

      res.json({ success: true, chat });
    }
  } catch (error) {
    console.error('Create chat error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// @route   GET /api/chat/:chatId
// @desc    Get chat messages
// @access  Private
router.get('/:chatId', auth, async (req, res) => {
  try {
    const { page = 1, limit = 50 } = req.query;
    const skip = (page - 1) * limit;

    const chat = await Chat.findById(req.params.chatId)
      .populate('participants', 'username fullName profilePicture isOnline lastSeen')
      .populate('groupAdmin', 'username fullName profilePicture')
      .populate({
        path: 'messages',
        populate: { path: 'sender', select: 'username fullName profilePicture' },
        options: { 
          sort: { createdAt: -1 },
          skip: skip,
          limit: parseInt(limit)
        }
      });

    if (!chat) {
      return res.status(404).json({ success: false, message: 'Chat not found' });
    }

    // Check if user is participant
    if (!chat.participants.some(p => p._id.toString() === req.userId.toString())) {
      return res.status(403).json({ success: false, message: 'Not authorized' });
    }

    res.json({ success: true, chat, page: parseInt(page) });
  } catch (error) {
    console.error('Get chat error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// @route   POST /api/chat/:chatId/message
// @desc    Send message
// @access  Private
router.post('/:chatId/message', auth, async (req, res) => {
  try {
    const { content, media } = req.body;

    if (!content && (!media || media.length === 0)) {
      return res.status(400).json({ 
        success: false, 
        message: 'Message must have content or media' 
      });
    }

    const chat = await Chat.findById(req.params.chatId);

    if (!chat) {
      return res.status(404).json({ success: false, message: 'Chat not found' });
    }

    // Check if user is participant
    if (!chat.participants.includes(req.userId)) {
      return res.status(403).json({ success: false, message: 'Not authorized' });
    }

    const message = {
      sender: req.userId,
      content,
      media: media || []
    };

    chat.messages.push(message);
    chat.lastMessageAt = new Date();
    await chat.save();

    const populatedChat = await Chat.findById(chat._id)
      .populate('participants', 'username fullName profilePicture isOnline')
      .populate({
        path: 'messages',
        populate: { path: 'sender', select: 'username fullName profilePicture' },
        options: { sort: { createdAt: -1 }, limit: 1 }
      });

    res.json({ 
      success: true, 
      message: 'Message sent', 
      chat: populatedChat,
      newMessage: populatedChat.messages[populatedChat.messages.length - 1]
    });
  } catch (error) {
    console.error('Send message error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// @route   PUT /api/chat/:chatId/read
// @desc    Mark messages as read
// @access  Private
router.put('/:chatId/read', auth, async (req, res) => {
  try {
    const chat = await Chat.findById(req.params.chatId);

    if (!chat) {
      return res.status(404).json({ success: false, message: 'Chat not found' });
    }

    // Mark all unread messages as read
    chat.messages.forEach(message => {
      if (message.sender.toString() !== req.userId.toString()) {
        const alreadyRead = message.readBy.some(
          r => r.user.toString() === req.userId.toString()
        );
        if (!alreadyRead) {
          message.readBy.push({ user: req.userId });
        }
      }
    });

    await chat.save();

    res.json({ success: true, message: 'Messages marked as read' });
  } catch (error) {
    console.error('Mark read error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// @route   DELETE /api/chat/:chatId
// @desc    Delete chat
// @access  Private
router.delete('/:chatId', auth, async (req, res) => {
  try {
    const chat = await Chat.findById(req.params.chatId);

    if (!chat) {
      return res.status(404).json({ success: false, message: 'Chat not found' });
    }

    // Only group admin can delete group chats
    if (chat.isGroupChat && chat.groupAdmin.toString() !== req.userId.toString()) {
      return res.status(403).json({ success: false, message: 'Only admin can delete group' });
    }

    await Chat.findByIdAndDelete(req.params.chatId);

    res.json({ success: true, message: 'Chat deleted' });
  } catch (error) {
    console.error('Delete chat error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

module.exports = router;
