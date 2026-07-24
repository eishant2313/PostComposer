import request from 'supertest';
import app from '../app.js';
import User from '../models/User.js';
import { connectTestDB, clearTestDB, disconnectTestDB } from './testDb.js';
import { createUserDirect, loginAndGetToken } from './helpers.js';

beforeAll(connectTestDB);
afterEach(clearTestDB);
afterAll(disconnectTestDB);

describe('Users API (admin only)', () => {
  it('rejects a non-admin (editor) with 403', async () => {
    await createUserDirect({ email: 'editor@example.com', role: 'editor' });
    const token = await loginAndGetToken('editor@example.com');

    const res = await request(app).get('/api/users').set('Authorization', `Bearer ${token}`);
    expect(res.status).toBe(403);
  });

  it('allows an admin to list users', async () => {
    const admin = await createUserDirect({ email: 'admin@example.com', role: 'admin' });
    const token = await loginAndGetToken('admin@example.com');

    const res = await request(app).get('/api/users').set('Authorization', `Bearer ${token}`);
    expect(res.status).toBe(200);
    expect(res.body.data.users.some((u) => u.id === admin._id.toString())).toBe(true);
  });

  it('blocks an admin from changing their own role', async () => {
    const admin = await createUserDirect({ email: 'admin@example.com', role: 'admin' });
    const token = await loginAndGetToken('admin@example.com');

    const res = await request(app)
      .put(`/api/users/${admin._id}/role`)
      .set('Authorization', `Bearer ${token}`)
      .send({ role: 'editor' });

    expect(res.status).toBe(400);
    // ...and the role must be genuinely unchanged in the database, not just rejected in response.
    const reloaded = await User.findById(admin._id);
    expect(reloaded.role).toBe('admin');
  });

  it('blocks an admin from deactivating their own account', async () => {
    const admin = await createUserDirect({ email: 'admin@example.com', role: 'admin' });
    const token = await loginAndGetToken('admin@example.com');

    const res = await request(app)
      .put(`/api/users/${admin._id}/status`)
      .set('Authorization', `Bearer ${token}`)
      .send({ isActive: false });

    expect(res.status).toBe(400);
  });

  it('blocks an admin from deleting their own account', async () => {
    const admin = await createUserDirect({ email: 'admin@example.com', role: 'admin' });
    const token = await loginAndGetToken('admin@example.com');

    const res = await request(app)
      .delete(`/api/users/${admin._id}`)
      .set('Authorization', `Bearer ${token}`);

    expect(res.status).toBe(400);
  });

  it("allows an admin to change a different user's role", async () => {
    await createUserDirect({ email: 'admin@example.com', role: 'admin' });
    const target = await createUserDirect({ email: 'target@example.com', role: 'viewer' });
    const token = await loginAndGetToken('admin@example.com');

    const res = await request(app)
      .put(`/api/users/${target._id}/role`)
      .set('Authorization', `Bearer ${token}`)
      .send({ role: 'editor' });

    expect(res.status).toBe(200);
    expect(res.body.data.user.role).toBe('editor');
  });

  it('allows an admin to deactivate a different user', async () => {
    await createUserDirect({ email: 'admin@example.com', role: 'admin' });
    const target = await createUserDirect({ email: 'target@example.com', role: 'editor' });
    const token = await loginAndGetToken('admin@example.com');

    const res = await request(app)
      .put(`/api/users/${target._id}/status`)
      .set('Authorization', `Bearer ${token}`)
      .send({ isActive: false });

    expect(res.status).toBe(200);
    expect(res.body.data.user.isActive).toBe(false);
  });

  it('rejects an invalid role value with 400', async () => {
    await createUserDirect({ email: 'admin@example.com', role: 'admin' });
    const target = await createUserDirect({ email: 'target@example.com', role: 'viewer' });
    const token = await loginAndGetToken('admin@example.com');

    const res = await request(app)
      .put(`/api/users/${target._id}/role`)
      .set('Authorization', `Bearer ${token}`)
      .send({ role: 'superuser' });

    expect(res.status).toBe(400);
  });
});
