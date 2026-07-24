import jwt from 'jsonwebtoken';

/**
 * Signs a JWT containing the user's id and role.
 * Role is embedded so the client can render role-aware UI without an
 * extra round trip, though the server always re-verifies permissions.
 */
const generateToken = (user) =>
  jwt.sign({ id: user._id, role: user.role }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || '7d',
  });

export default generateToken;
