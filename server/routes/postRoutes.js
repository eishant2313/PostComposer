import { Router } from 'express';
import { body } from 'express-validator';
import {
  createPost,
  getPosts,
  getPostById,
  updatePost,
  deletePost,
  duplicatePost,
} from '../controllers/postController.js';
import { protect, authorize } from '../middleware/authMiddleware.js';
import { handleValidation } from '../middleware/validate.js';
import { PLATFORMS, POST_STATUSES } from '../utils/platformRules.js';

const router = Router();

const postValidation = [
  body('platforms')
    .isArray({ min: 1 })
    .withMessage('Select at least one platform')
    .custom((arr) => arr.every((p) => PLATFORMS.includes(p)))
    .withMessage('Invalid platform selected'),
  body('content').optional().isString(),
  body('status').optional().isIn(POST_STATUSES).withMessage('Invalid status'),
  body('scheduledAt').optional().isISO8601().withMessage('Invalid scheduled date'),
];

// All authenticated roles (including viewer) can read.
router.get('/', protect, getPosts);
router.get('/:id', protect, getPostById);

// Only editors/admins can write — viewers are read-only per RBAC design.
router.post('/', protect, authorize('admin', 'editor'), postValidation, handleValidation, createPost);
router.put('/:id', protect, authorize('admin', 'editor'), postValidation, handleValidation, updatePost);
router.delete('/:id', protect, authorize('admin', 'editor'), deletePost);
router.post('/:id/duplicate', protect, authorize('admin', 'editor'), duplicatePost);

export default router;
