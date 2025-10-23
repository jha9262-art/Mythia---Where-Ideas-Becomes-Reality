const express = require('express');
const router = express.Router();
const Post = require('../models/Post');
const User = require('../models/User');
const Notification = require('../models/Notification');
const auth = require('../middleware/auth');
const { postUpload } = require('../middleware/postUpload');

// @route   POST /api/posts
// @desc    Create a new post
// @access  Private
router.post('/', auth, async (req, res) => {
  try {
    const { content, media, tags, location, visibility } = req.body;

    if (!content && (!media || media.length === 0)) {
      return res.status(400).json({ 
        success: false, 
        message: 'Post must have content or media' 
      });
    }

    const post = new Post({
      author: req.userId,
      content,
      media: media || [],
      tags: tags || [],
      location,
      visibility: visibility || 'public'
    });

    await post.save();
    
    // Add post to user's posts array
    await User.findByIdAndUpdate(req.userId, {
      $push: { posts: post._id }
    });

    const populatedPost = await Post.findById(post._id)
      .populate('author', 'username fullName profilePicture isVerified');

    res.status(201).json({ 
      success: true, 
      message: 'Post created successfully', 
      post: populatedPost 
    });
  } catch (error) {
    console.error('Create post error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// @route   POST /api/posts/upload
// @desc    Create a new post with media upload
// @access  Private
router.post('/upload', auth, postUpload.array('media', 10), async (req, res) => {
  try {
    const { content, tags, location, visibility } = req.body;
    const files = req.files;

    if (!content && (!files || files.length === 0)) {
      return res.status(400).json({ 
        success: false, 
        message: 'Post must have content or media' 
      });
    }

    // Process uploaded files
    const media = files ? files.map(file => ({
      type: file.mimetype.startsWith('video/') ? 'video' : 'image',
      url: file.path,
      filename: file.filename,
      size: file.size
    })) : [];

    const post = new Post({
      author: req.userId,
      content: content || '',
      media,
      tags: tags ? JSON.parse(tags) : [],
      location,
      visibility: visibility || 'public'
    });

    await post.save();
    
    // Add post to user's posts array
    await User.findByIdAndUpdate(req.userId, {
      $push: { posts: post._id }
    });

    const populatedPost = await Post.findById(post._id)
      .populate('author', 'username fullName profilePicture isVerified');

    res.status(201).json({ 
      success: true, 
      message: 'Post created successfully', 
      post: populatedPost 
    });
  } catch (error) {
    console.error('Create post with media error:', error);
    res.status(500).json({ 
      success: false, 
      message: error.message || 'Server error' 
    });
  }
});

// @route   GET /api/posts/feed
// @desc    Get user feed
// @access  Private
router.get('/feed', auth, async (req, res) => {
  try {
    const { page = 1, limit = 20 } = req.query;
    const skip = (page - 1) * limit;

    const currentUser = await User.findById(req.userId);
    
    if (!currentUser) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    const followingIds = currentUser.following || [];

    let query;
    
    // If user is following people, show their posts + own posts
    // Otherwise, show all public posts (like explore page)
    if (followingIds.length > 0) {
      query = {
        $or: [
          { author: { $in: followingIds } },
          { author: req.userId }
        ],
        visibility: { $in: ['public', 'followers'] }
      };
    } else {
      // Show all public posts if not following anyone
      query = { visibility: 'public' };
    }

    const posts = await Post.find(query)
      .populate('author', 'username fullName profilePicture isVerified')
      .populate('comments.user', 'username fullName profilePicture')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit));

    res.json({ success: true, posts, page: parseInt(page) });
  } catch (error) {
    console.error('Get feed error:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Server error',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

// @route   GET /api/posts/explore
// @desc    Get explore/trending posts
// @access  Private
router.get('/explore', auth, async (req, res) => {
  try {
    const { page = 1, limit = 20 } = req.query;
    const skip = (page - 1) * limit;

    // Get public posts sorted by likes and recent activity
    const posts = await Post.find({ visibility: 'public' })
      .populate('author', 'username fullName profilePicture isVerified')
      .populate('comments.user', 'username fullName profilePicture')
      .sort({ likes: -1, createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit));

    res.json({ success: true, posts, page: parseInt(page) });
  } catch (error) {
    console.error('Get explore error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// @route   GET /api/posts/:postId
// @desc    Get single post
// @access  Private
router.get('/:postId', auth, async (req, res) => {
  try {
    const post = await Post.findById(req.params.postId)
      .populate('author', 'username fullName profilePicture isVerified')
      .populate('comments.user', 'username fullName profilePicture');

    if (!post) {
      return res.status(404).json({ success: false, message: 'Post not found' });
    }

    res.json({ success: true, post });
  } catch (error) {
    console.error('Get post error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// @route   PUT /api/posts/:postId
// @desc    Update post
// @access  Private
router.put('/:postId', auth, async (req, res) => {
  try {
    const post = await Post.findById(req.params.postId);

    if (!post) {
      return res.status(404).json({ success: false, message: 'Post not found' });
    }

    if (post.author.toString() !== req.userId.toString()) {
      return res.status(403).json({ success: false, message: 'Not authorized' });
    }

    const { content, tags, location, visibility } = req.body;
    
    if (content !== undefined) post.content = content;
    if (tags !== undefined) post.tags = tags;
    if (location !== undefined) post.location = location;
    if (visibility !== undefined) post.visibility = visibility;
    post.isEdited = true;

    await post.save();

    const updatedPost = await Post.findById(post._id)
      .populate('author', 'username fullName profilePicture isVerified');

    res.json({ success: true, message: 'Post updated', post: updatedPost });
  } catch (error) {
    console.error('Update post error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// @route   DELETE /api/posts/:postId
// @desc    Delete post
// @access  Private
router.delete('/:postId', auth, async (req, res) => {
  try {
    const post = await Post.findById(req.params.postId);

    if (!post) {
      return res.status(404).json({ success: false, message: 'Post not found' });
    }

    if (post.author.toString() !== req.userId.toString()) {
      return res.status(403).json({ success: false, message: 'Not authorized' });
    }

    await Post.findByIdAndDelete(req.params.postId);
    
    // Remove post from user's posts array
    await User.findByIdAndUpdate(req.userId, {
      $pull: { posts: req.params.postId }
    });

    res.json({ success: true, message: 'Post deleted' });
  } catch (error) {
    console.error('Delete post error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// @route   POST /api/posts/:postId/like
// @desc    Like/Unlike post
// @access  Private
router.post('/:postId/like', auth, async (req, res) => {
  try {
    const post = await Post.findById(req.params.postId);

    if (!post) {
      return res.status(404).json({ success: false, message: 'Post not found' });
    }

    const isLiked = post.likes.includes(req.userId);

    if (isLiked) {
      // Unlike
      post.likes = post.likes.filter(id => id.toString() !== req.userId.toString());
      await post.save();
      res.json({ success: true, message: 'Post unliked', isLiked: false, likesCount: post.likes.length });
    } else {
      // Like
      post.likes.push(req.userId);
      await post.save();

      // Create notification
      if (post.author.toString() !== req.userId.toString()) {
        await Notification.create({
          recipient: post.author,
          sender: req.userId,
          type: 'like',
          post: post._id
        });
      }

      res.json({ success: true, message: 'Post liked', isLiked: true, likesCount: post.likes.length });
    }
  } catch (error) {
    console.error('Like post error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// @route   POST /api/posts/:postId/comment
// @desc    Add comment to post
// @access  Private
router.post('/:postId/comment', auth, async (req, res) => {
  try {
    const { text } = req.body;

    if (!text || text.trim() === '') {
      return res.status(400).json({ success: false, message: 'Comment text is required' });
    }

    const post = await Post.findById(req.params.postId);

    if (!post) {
      return res.status(404).json({ success: false, message: 'Post not found' });
    }

    const comment = {
      user: req.userId,
      text: text.trim()
    };

    post.comments.push(comment);
    await post.save();

    // Create notification
    if (post.author.toString() !== req.userId.toString()) {
      await Notification.create({
        recipient: post.author,
        sender: req.userId,
        type: 'comment',
        post: post._id,
        comment: text.trim()
      });
    }

    const updatedPost = await Post.findById(post._id)
      .populate('author', 'username fullName profilePicture isVerified')
      .populate('comments.user', 'username fullName profilePicture');

    res.json({ success: true, message: 'Comment added', post: updatedPost });
  } catch (error) {
    console.error('Add comment error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// @route   POST /api/posts/:postId/save
// @desc    Save/Unsave post
// @access  Private
router.post('/:postId/save', auth, async (req, res) => {
  try {
    const user = await User.findById(req.userId);
    const isSaved = user.savedPosts.includes(req.params.postId);

    if (isSaved) {
      user.savedPosts = user.savedPosts.filter(id => id.toString() !== req.params.postId);
      await user.save();
      res.json({ success: true, message: 'Post unsaved', isSaved: false });
    } else {
      user.savedPosts.push(req.params.postId);
      await user.save();
      res.json({ success: true, message: 'Post saved', isSaved: true });
    }
  } catch (error) {
    console.error('Save post error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

module.exports = router;
