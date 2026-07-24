import asyncHandler from 'express-async-handler';
import User, { ROLES } from '../models/User.js';

/**
 * Guards against locking the team out of admin access: refuses to demote,
 * deactivate, or delete the *last* remaining active admin. `excludeId` is
 * the user being acted on — we count every other active admin besides them.
 */
export async function assertNotLastAdmin(targetUser, excludeId) {
  if (targetUser.role !== 'admin') return;
  const otherActiveAdmins = await User.countDocuments({
    role: 'admin',
    isActive: true,
    _id: { $ne: excludeId },
  });
  if (otherActiveAdmins === 0) {
    const err = new Error('At least one active admin must remain — cannot proceed.');
    err.statusCode = 400;
    throw err;
  }
}

/**
 * @desc    List users (search by name/email, filter by role, paginated)
 * @route   GET /api/users
 * @access  Private (admin only)
 */
export const getUsers = asyncHandler(async (req, res) => {
  const { search, role, page = 1, limit = 20 } = req.query;

  const filter = {};
  if (role) filter.role = role;
  if (search) {
    filter.$or = [
      { name: { $regex: search, $options: 'i' } },
      { email: { $regex: search, $options: 'i' } },
    ];
  }

  const pageNum = Math.max(Number(page) || 1, 1);
  const limitNum = Math.min(Math.max(Number(limit) || 20, 1), 100);

  const [users, total] = await Promise.all([
    User.find(filter)
      .sort({ createdAt: -1 })
      .skip((pageNum - 1) * limitNum)
      .limit(limitNum),
    User.countDocuments(filter),
  ]);

  res.status(200).json({
    success: true,
    data: {
      users: users.map((u) => u.toSafeJSON()),
      total,
      page: pageNum,
      limit: limitNum,
      pages: Math.ceil(total / limitNum),
    },
  });
});

/**
 * @desc    Create a new user directly ("invite" — no email service in
 *          this build, so the admin sets an initial password and shares
 *          it out-of-band).
 * @route   POST /api/users
 * @access  Private (admin only)
 */
export const createUser = asyncHandler(async (req, res) => {
  const { name, email, password, role } = req.body;

  const existing = await User.findOne({ email });
  if (existing) {
    res.status(409);
    throw new Error('An account with this email already exists');
  }

  const user = await User.create({
    name,
    email,
    password,
    role: ROLES.includes(role) ? role : 'editor',
  });

  res.status(201).json({ success: true, data: { user: user.toSafeJSON() } });
});

/**
 * @desc    Change a user's role
 * @route   PUT /api/users/:id/role
 * @access  Private (admin only)
 */
export const updateUserRole = asyncHandler(async (req, res) => {
  const { role } = req.body;
  if (!ROLES.includes(role)) {
    res.status(400);
    throw new Error('Invalid role');
  }

  if (req.params.id === req.user._id.toString()) {
    res.status(400);
    throw new Error('You cannot change your own role');
  }

  const user = await User.findById(req.params.id);
  if (!user) {
    res.status(404);
    throw new Error('User not found');
  }

  if (role !== 'admin') {
    await assertNotLastAdmin(user, user._id);
  }

  user.role = role;
  await user.save();

  res.status(200).json({ success: true, data: { user: user.toSafeJSON() } });
});

/**
 * @desc    Activate or deactivate a user
 * @route   PUT /api/users/:id/status
 * @access  Private (admin only)
 */
export const updateUserStatus = asyncHandler(async (req, res) => {
  const { isActive } = req.body;

  if (req.params.id === req.user._id.toString()) {
    res.status(400);
    throw new Error('You cannot deactivate your own account');
  }

  const user = await User.findById(req.params.id);
  if (!user) {
    res.status(404);
    throw new Error('User not found');
  }

  if (isActive === false) {
    await assertNotLastAdmin(user, user._id);
  }

  user.isActive = Boolean(isActive);
  await user.save();

  res.status(200).json({ success: true, data: { user: user.toSafeJSON() } });
});

/**
 * @desc    Delete a user
 * @route   DELETE /api/users/:id
 * @access  Private (admin only)
 */
export const deleteUser = asyncHandler(async (req, res) => {
  if (req.params.id === req.user._id.toString()) {
    res.status(400);
    throw new Error('You cannot delete your own account');
  }

  const user = await User.findById(req.params.id);
  if (!user) {
    res.status(404);
    throw new Error('User not found');
  }

  await assertNotLastAdmin(user, user._id);

  await user.deleteOne();

  res.status(200).json({ success: true, message: 'User deleted' });
});
