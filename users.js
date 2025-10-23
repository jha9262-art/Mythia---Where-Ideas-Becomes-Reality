const express = require('express');
const router = express.Router();
const User = require('../models/User');
const Post = require('../models/Post');
const auth = require('../middleware/auth');
const { upload } = require('../middleware/upload');

// @route   GET /api/users/search
// @desc    Search users
// @access  Private
router.get('/search', auth, async (req, res) => {
  try {
    const { q } = req.query;
    
    if (!q || q.trim() === '') {
      return res.status(400).json({ success: false, message: 'Search query is required' });
    }

    const users = await User.find({
      $or: [
        { username: { $regex: q, $options: 'i' } },
        { fullName: { $regex: q, $options: 'i' } }
      ]
    })
    .select('username fullName profilePicture bio isVerified')
    .limit(20);

    res.json({ success: true, users });
  } catch (error) {
    console.error('Search error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// @route   GET /api/users/:username
// @desc    Get user profile
// @access  Private
router.get('/:username', auth, async (req, res) => {
  try {
    const user = await User.findOne({ username: req.params.username })
      .select('-password')
      .populate('followers', 'username fullName profilePicture')
      .populate('following', 'username fullName profilePicture');

    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    // Get user's posts
    const posts = await Post.find({ author: user._id })
      .populate('author', 'username fullName profilePicture isVerified')
      .sort({ createdAt: -1 })
      .limit(20);

    res.json({ 
      success: true, 
      user,
      posts,
      stats: {
        postsCount: posts.length,
        followersCount: user.followers.length,
        followingCount: user.following.length
      }
    });
  } catch (error) {
    console.error('Get profile error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// @route   POST /api/users/upload/avatar
// @desc    Upload profile picture
// @access  Private
router.post('/upload/avatar', auth, upload.single('avatar'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ success: false, message: 'No file uploaded' });
    }

    const user = await User.findByIdAndUpdate(
      req.userId,
      { profilePicture: req.file.path },
      { new: true }
    ).select('-password');

    res.json({ 
      success: true, 
      message: 'Profile picture updated successfully',
      profilePicture: req.file.path,
      user 
    });
  } catch (error) {
    console.error('Upload avatar error:', error);
    res.status(500).json({ success: false, message: 'Failed to upload avatar' });
  }
});

// @route   PUT /api/users/profile
// @desc    Update user profile
// @access  Private
router.put('/profile', auth, async (req, res) => {
  try {
    const { fullName, bio, profilePicture, coverPhoto, isPrivate } = req.body;
    
    const updateFields = {};
    if (fullName) updateFields.fullName = fullName;
    if (bio !== undefined) updateFields.bio = bio;
    if (profilePicture) updateFields.profilePicture = profilePicture;
    if (coverPhoto !== undefined) updateFields.coverPhoto = coverPhoto;
    if (isPrivate !== undefined) updateFields.isPrivate = isPrivate;
    
    // Mark profile as completed if bio is provided
    if (bio && bio.trim().length > 0) {
      updateFields.profileCompleted = true;
    }

    const user = await User.findByIdAndUpdate(
      req.userId,
      { $set: updateFields },
      { new: true }
    ).select('-password');

    res.json({ success: true, message: 'Profile updated successfully', user });
  } catch (error) {
    console.error('Update profile error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// @route   POST /api/users/:userId/follow
// @desc    Follow/Unfollow user
// @access  Private
router.post('/:userId/follow', auth, async (req, res) => {
  try {
    const targetUserId = req.params.userId;
    
    if (targetUserId === req.userId.toString()) {
      return res.status(400).json({ success: false, message: 'You cannot follow yourself' });
    }

    const currentUser = await User.findById(req.userId);
    const targetUser = await User.findById(targetUserId);

    if (!targetUser) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    const isFollowing = currentUser.following.includes(targetUserId);

    if (isFollowing) {
      // Unfollow
      currentUser.following = currentUser.following.filter(
        id => id.toString() !== targetUserId
      );
      targetUser.followers = targetUser.followers.filter(
        id => id.toString() !== req.userId.toString()
      );
      await currentUser.save();
      await targetUser.save();

      res.json({ success: true, message: 'Unfollowed successfully', isFollowing: false });
    } else {
      // Follow
      currentUser.following.push(targetUserId);
      targetUser.followers.push(req.userId);
      await currentUser.save();
      await targetUser.save();

      // Create notification
      const Notification = require('../models/Notification');
      await Notification.create({
        recipient: targetUserId,
        sender: req.userId,
        type: 'follow'
      });

      res.json({ success: true, message: 'Followed successfully', isFollowing: true });
    }
  } catch (error) {
    console.error('Follow error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// @route   POST /api/users/:userId/block
// @desc    Block/Unblock user
// @access  Private
router.post('/:userId/block', auth, async (req, res) => {
  try {
    const targetUserId = req.params.userId;
    
    if (targetUserId === req.userId.toString()) {
      return res.status(400).json({ success: false, message: 'You cannot block yourself' });
    }

    const currentUser = await User.findById(req.userId);
    const isBlocked = currentUser.blockedUsers.includes(targetUserId);

    if (isBlocked) {
      // Unblock
      currentUser.blockedUsers = currentUser.blockedUsers.filter(
        id => id.toString() !== targetUserId
      );
      await currentUser.save();
      res.json({ success: true, message: 'User unblocked', isBlocked: false });
    } else {
      // Block
      currentUser.blockedUsers.push(targetUserId);
      await currentUser.save();
      res.json({ success: true, message: 'User blocked', isBlocked: true });
    }
  } catch (error) {
    console.error('Block error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// @route   GET /api/users/suggestions
// @desc    Get user suggestions
// @access  Private
router.get('/explore/suggestions', auth, async (req, res) => {
  try {
    const currentUser = await User.findById(req.userId);
    
    // Find users not followed by current user
    const suggestions = await User.find({
      _id: { 
        $ne: req.userId,
        $nin: currentUser.following 
      }
    })
    .select('username fullName profilePicture bio isVerified')
    .limit(10);

    res.json({ success: true, suggestions });
  } catch (error) {
    console.error('Suggestions error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

module.exports = router;
