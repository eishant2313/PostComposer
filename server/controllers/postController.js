import asyncHandler from 'express-async-handler';
import Post from '../models/Post.js';
import { validatePostForPlatforms } from '../utils/platformRules.js';

/**
 * @desc    Create a new post (draft or scheduled)
 * @route   POST /api/posts
 * @access  Private (admin, editor)
 */
export const createPost = asyncHandler(async (req, res) => {
  const { title, content, platforms, mediaUrls, status, scheduledAt } = req.body;

  const { valid, errors } = validatePostForPlatforms({ content, platforms });
  if (!valid) {
    res.status(400);
    throw new Error(Object.values(errors)[0]);
  }

  if (status === 'scheduled' && !scheduledAt) {
    res.status(400);
    throw new Error('A scheduled post requires scheduledAt');
  }

  const post = await Post.create({
    author: req.user._id,
    title,
    content,
    platforms,
    mediaUrls,
    status: status || 'draft',
    scheduledAt: status === 'scheduled' ? scheduledAt : null,
  });

  res.status(201).json({ success: true, data: { post } });
});

/**
 * @desc    List posts with optional filters (status, platform, search, date range)
 * @route   GET /api/posts
 * @access  Private (all roles — viewer is read-only)
 * @query   status, platform, search, from, to, page, limit
 */
export const getPosts = asyncHandler(async (req, res) => {
  const { status, platform, search, from, to, page = 1, limit = 20 } = req.query;

  const filter = {};
  if (status) filter.status = status;
  if (platform) filter.platforms = platform;
  if (search) filter.$text = { $search: search };
  if (from || to) {
    filter.scheduledAt = {};
    if (from) filter.scheduledAt.$gte = new Date(from);
    if (to) filter.scheduledAt.$lte = new Date(to);
  }

  const pageNum = Math.max(Number(page) || 1, 1);
  const limitNum = Math.min(Math.max(Number(limit) || 20, 1), 100);

  const [posts, total] = await Promise.all([
    Post.find(filter)
      .sort({ updatedAt: -1 })
      .skip((pageNum - 1) * limitNum)
      .limit(limitNum)
      .populate('author', 'name email'),
    Post.countDocuments(filter),
  ]);

  res.status(200).json({
    success: true,
    data: { posts, total, page: pageNum, limit: limitNum, pages: Math.ceil(total / limitNum) },
  });
});

/**
 * @desc    Get a single post by id
 * @route   GET /api/posts/:id
 * @access  Private (all roles)
 */
export const getPostById = asyncHandler(async (req, res) => {
  const post = await Post.findById(req.params.id).populate('author', 'name email');
  if (!post) {
    res.status(404);
    throw new Error('Post not found');
  }
  res.status(200).json({ success: true, data: { post } });
});

/**
 * @desc    Update a post
 * @route   PUT /api/posts/:id
 * @access  Private (admin, editor)
 */
export const updatePost = asyncHandler(async (req, res) => {
  const post = await Post.findById(req.params.id);
  if (!post) {
    res.status(404);
    throw new Error('Post not found');
  }

  const { title, content, platforms, mediaUrls, status, scheduledAt } = req.body;

  const nextContent = content !== undefined ? content : post.content;
  const nextPlatforms = platforms !== undefined ? platforms : post.platforms;

  const { valid, errors } = validatePostForPlatforms({
    content: nextContent,
    platforms: nextPlatforms,
  });
  if (!valid) {
    res.status(400);
    throw new Error(Object.values(errors)[0]);
  }

  if (title !== undefined) post.title = title;
  if (content !== undefined) post.content = content;
  if (platforms !== undefined) post.platforms = platforms;
  if (mediaUrls !== undefined) post.mediaUrls = mediaUrls;
  if (status !== undefined) post.status = status;
  if (status === 'scheduled') {
    if (!scheduledAt && !post.scheduledAt) {
      res.status(400);
      throw new Error('A scheduled post requires scheduledAt');
    }
    if (scheduledAt !== undefined) post.scheduledAt = scheduledAt;
  } else if (status === 'draft') {
    post.scheduledAt = null;
  }

  await post.save();

  res.status(200).json({ success: true, data: { post } });
});

/**
 * @desc    Delete a post
 * @route   DELETE /api/posts/:id
 * @access  Private (admin, editor)
 */
export const deletePost = asyncHandler(async (req, res) => {
  const post = await Post.findById(req.params.id);
  if (!post) {
    res.status(404);
    throw new Error('Post not found');
  }
  await post.deleteOne();
  res.status(200).json({ success: true, message: 'Post deleted' });
});

/**
 * @desc    Duplicate a post (used by Draft Management — included here
 *          since it's a trivial extension of the same resource)
 * @route   POST /api/posts/:id/duplicate
 * @access  Private (admin, editor)
 */
export const duplicatePost = asyncHandler(async (req, res) => {
  const original = await Post.findById(req.params.id);
  if (!original) {
    res.status(404);
    throw new Error('Post not found');
  }

  const copy = await Post.create({
    author: req.user._id,
    title: original.title ? `${original.title} (copy)` : '',
    content: original.content,
    platforms: original.platforms,
    mediaUrls: original.mediaUrls,
    status: 'draft',
    scheduledAt: null,
  });

  res.status(201).json({ success: true, data: { post: copy } });
});
