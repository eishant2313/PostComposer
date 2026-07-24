import jwt from 'jsonwebtoken';
import asyncHandler from 'express-async-handler';
import User from '../models/User.js';

/**
 * protect
 * Verifies the Bearer JWT on the Authorization header, loads the
 * corresponding user (minus password), and attaches it to req.user.
 * Rejects with 401 if the token is missing, invalid, expired, or the
 * user no longer exists / has been deactivated.
 */
export const protect = asyncHandler(async (req, res, next) => {
  let token;
  const authHeader = req.headers.authorization;

  if (authHeader && authHeader.startsWith('Bearer ')) {
    token = authHeader.split(' ')[1];
  }

  if (!token) {
    res.status(401);
    throw new Error('Not authorized — no token provided');
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findById(decoded.id);

    if (!user) {
      res.status(401);
      throw new Error('Not authorized — user no longer exists');
    }
    if (!user.isActive) {
      res.status(403);
      throw new Error('Account is deactivated. Contact an administrator.');
    }

    req.user = user;
    next();
  } catch (err) {
    res.status(401);
    throw new Error('Not authorized — invalid or expired token');
  }
});

/**
 * authorize(...roles)
 * RBAC guard. Use after `protect`. Restricts a route to the given
 * roles, e.g. authorize('admin') or authorize('admin', 'editor').
 */
export const authorize = (...roles) => (req, res, next) => {
  if (!req.user) {
    res.status(401);
    throw new Error('Not authorized');
  }
  if (!roles.includes(req.user.role)) {
    res.status(403);
    throw new Error(`Role '${req.user.role}' is not permitted to perform this action`);
  }
  next();
};
