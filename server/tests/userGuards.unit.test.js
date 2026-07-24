import { assertNotLastAdmin } from '../controllers/userController.js';
import User from '../models/User.js';
import { connectTestDB, clearTestDB, disconnectTestDB } from './testDb.js';

beforeAll(connectTestDB);
afterEach(clearTestDB);
afterAll(disconnectTestDB);

describe('assertNotLastAdmin guard', () => {
  it('throws when the target is the only active admin', async () => {
    const soleAdmin = await User.create({
      name: 'Sole Admin',
      email: 'sole@example.com',
      password: 'Password123!',
      role: 'admin',
    });

    await expect(assertNotLastAdmin(soleAdmin, soleAdmin._id)).rejects.toThrow(
      /at least one active admin/i
    );
  });

  it('does not throw when another active admin remains', async () => {
    const admin1 = await User.create({
      name: 'Admin One',
      email: 'admin1@example.com',
      password: 'Password123!',
      role: 'admin',
    });
    await User.create({
      name: 'Admin Two',
      email: 'admin2@example.com',
      password: 'Password123!',
      role: 'admin',
    });

    await expect(assertNotLastAdmin(admin1, admin1._id)).resolves.toBeUndefined();
  });

  it('does not throw (and does not even query) when the target is not an admin', async () => {
    const viewer = await User.create({
      name: 'Just A Viewer',
      email: 'viewer@example.com',
      password: 'Password123!',
      role: 'viewer',
    });

    // No admins exist at all here — if this function incorrectly checked
    // "at least one admin exists" instead of "is THIS demotion safe", it
    // would throw. It should short-circuit immediately for non-admin targets.
    await expect(assertNotLastAdmin(viewer, viewer._id)).resolves.toBeUndefined();
  });

  it('ignores deactivated admins when counting "other active admins"', async () => {
    const activeAdmin = await User.create({
      name: 'Active Admin',
      email: 'active@example.com',
      password: 'Password123!',
      role: 'admin',
    });
    await User.create({
      name: 'Deactivated Admin',
      email: 'inactive@example.com',
      password: 'Password123!',
      role: 'admin',
      isActive: false,
    });

    // Only one ACTIVE admin exists (activeAdmin) — the deactivated one
    // shouldn't count as a safety net.
    await expect(assertNotLastAdmin(activeAdmin, activeAdmin._id)).rejects.toThrow();
  });
});
