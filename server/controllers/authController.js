import asyncHandler from 'express-async-handler';
import User, { ROLES } from '../models/User.js';
import generateToken from '../utils/generateToken.js';

/**
 * @desc    Register a new user
 * @route   POST /api/auth/register
 * @access  Public
 *
 * NOTE: Self-registration always creates an "editor" (the safe default).
 * Promoting someone to "admin" is done via the User Management stage by
 * an existing admin — you can never grant yourself admin at signup.
 */
export const register = asyncHandler(async (req, res) => {
  const { name, email, password } = req.body;

  const existing = await User.findOne({ email });
  if (existing) {
    res.status(409);
    throw new Error('An account with this email already exists');
  }

  const user = await User.create({
    name,
    email,
    password,
    role: 'editor',
  });

  const token = generateToken(user);

  res.status(201).json({
    success: true,
    data: { user: user.toSafeJSON(), token },
  });
});

/**
 * @desc    Authenticate user & return JWT
 * @route   POST /api/auth/login
 * @access  Public
 */
export const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;

  const user = await User.findOne({ email }).select('+password');
  if (!user || !(await user.comparePassword(password))) {
    res.status(401);
    throw new Error('Invalid email or password');
  }

  if (!user.isActive) {
    res.status(403);
    throw new Error('Account is deactivated. Contact an administrator.');
  }

  user.lastLoginAt = new Date();
  await user.save();

  const token = generateToken(user);

  res.status(200).json({
    success: true,
    data: { user: user.toSafeJSON(), token },
  });
});

/**
 * @desc    Log out the current user
 * @route   POST /api/auth/logout
 * @access  Private
 *
 * JWTs are stateless, so "logout" is primarily a client-side action
 * (discarding the token). This endpoint exists for symmetry and as a
 * hook point for a future token-blocklist / refresh-token strategy.
 */
export const logout = asyncHandler(async (req, res) => {
  res.status(200).json({ success: true, message: 'Logged out successfully' });
});

/**
 * @desc    Get the currently authenticated user
 * @route   GET /api/auth/me
 * @access  Private
 */
export const getMe = asyncHandler(async (req, res) => {
  res.status(200).json({ success: true, data: { user: req.user.toSafeJSON() } });
});

/**
 * @desc    Update the current user's profile (name / avatar)
 * @route   PUT /api/auth/me
 * @access  Private
 */
export const updateProfile = asyncHandler(async (req, res) => {
  const { name, avatarUrl } = req.body;

  if (name !== undefined) req.user.name = name;
  if (avatarUrl !== undefined) req.user.avatarUrl = avatarUrl;

  await req.user.save();

  res.status(200).json({ success: true, data: { user: req.user.toSafeJSON() } });
});

/**
 * @desc    Change the current user's password
 * @route   PUT /api/auth/change-password
 * @access  Private
 */
export const changePassword = asyncHandler(async (req, res) => {
  const { currentPassword, newPassword } = req.body;

  const user = await User.findById(req.user._id).select('+password');
  if (!(await user.comparePassword(currentPassword))) {
    res.status(401);
    throw new Error('Current password is incorrect');
  }

  user.password = newPassword;
  await user.save();

  res.status(200).json({ success: true, message: 'Password updated successfully' });
});

// Exported for reuse by validators / seed scripts that need the role list.
export const AVAILABLE_ROLES = ROLES;
