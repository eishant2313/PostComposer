import mongoose from 'mongoose';
import { PLATFORMS, POST_STATUSES } from '../utils/platformRules.js';

/**
 * A single Post document represents one piece of content composed for one
 * or more platforms. `content` is shared across the selected platforms
 * (the Composer shows a live per-platform character count against this
 * same text) — per-platform content variants are a possible future
 * enhancement, not needed for this build.
 */
const postSchema = new mongoose.Schema(
  {
    author: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    title: {
      type: String,
      trim: true,
      maxlength: [120, 'Title cannot exceed 120 characters'],
      default: '',
    },
    content: {
      type: String,
      default: '',
      maxlength: [63206, 'Content exceeds the maximum allowed length'], // Facebook's ceiling — the practical upper bound across platforms
    },
    platforms: {
      type: [String],
      enum: PLATFORMS,
      validate: {
        validator: (arr) => Array.isArray(arr) && arr.length > 0,
        message: 'Select at least one platform',
      },
      required: true,
    },
    mediaUrls: {
      type: [String],
      default: [],
    },
    status: {
      type: String,
      enum: POST_STATUSES,
      default: 'draft',
    },
    scheduledAt: {
      type: Date,
      default: null,
    },
    publishedAt: {
      type: Date,
      default: null,
    },
  },
  { timestamps: true }
);

// Support the Draft Management stage's search (title/content) efficiently.
postSchema.index({ title: 'text', content: 'text' });
postSchema.index({ status: 1, scheduledAt: 1 });

const Post = mongoose.model('Post', postSchema);

export default Post;
