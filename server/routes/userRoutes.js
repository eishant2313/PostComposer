import { Router } from 'express';
import { body } from 'express-validator';
import {
  getUsers,
  createUser,
  updateUserRole,
  updateUserStatus,
  deleteUser,
} from '../controllers/userController.js';
import { protect, authorize } from '../middleware/authMiddleware.js';
import { handleValidation } from '../middleware/validate.js';
import { ROLES } from '../models/User.js';

const router = Router();

// Every route here is admin-only — this whole resource is sensitive
// (account roles, activation), unlike posts which viewers can at least read.
router.use(protect, authorize('admin'));

const createUserValidation = [
  body('name').trim().notEmpty().withMessage('Name is required'),
  body('email').isEmail().withMessage('A valid email is required').normalizeEmail(),
  body('password')
    .isLength({ min: 8 })
    .withMessage('Password must be at least 8 characters'),
  body('role').optional().isIn(ROLES).withMessage('Invalid role'),
];

const roleValidation = [body('role').isIn(ROLES).withMessage('Invalid role')];
const statusValidation = [body('isActive').isBoolean().withMessage('isActive must be a boolean')];

router.get('/', getUsers);
router.post('/', createUserValidation, handleValidation, createUser);
router.put('/:id/role', roleValidation, handleValidation, updateUserRole);
router.put('/:id/status', statusValidation, handleValidation, updateUserStatus);
router.delete('/:id', deleteUser);

export default router;
