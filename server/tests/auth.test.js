import request from 'supertest';
import app from '../app.js';
import User from '../models/User.js';
import { connectTestDB, clearTestDB, disconnectTestDB } from './testDb.js';
import { createUserDirect } from './helpers.js';

beforeAll(connectTestDB);
afterEach(clearTestDB);
afterAll(disconnectTestDB);

describe('Auth API', () => {
  describe('POST /api/auth/register', () => {
    it('creates a new user and always assigns the editor role, regardless of what the client sends', async () => {
      const res = await request(app).post('/api/auth/register').send({
        name: 'Ada Lovelace',
        email: 'ada@example.com',
        password: 'Password123!',
        role: 'admin', // attempting self-promotion — must be ignored
      });

      expect(res.status).toBe(201);
      expect(res.body.success).toBe(true);
      expect(res.body.data.user.role).toBe('editor');
      expect(res.body.data.token).toBeDefined();
      expect(res.body.data.user.password).toBeUndefined();
    });

    it('rejects a duplicate email with 409', async () => {
      await createUserDirect({ email: 'dupe@example.com' });

      const res = await request(app).post('/api/auth/register').send({
        name: 'Someone Else',
        email: 'dupe@example.com',
        password: 'Password123!',
      });

      expect(res.status).toBe(409);
      expect(res.body.success).toBe(false);
    });

    it('rejects a password shorter than 8 characters', async () => {
      const res = await request(app).post('/api/auth/register').send({
        name: 'Short Password',
        email: 'short@example.com',
        password: 'short',
      });

      expect(res.status).toBe(400);
    });
  });

  describe('POST /api/auth/login', () => {
    it('logs in with correct credentials', async () => {
      await createUserDirect({ email: 'login@example.com', password: 'Password123!' });

      const res = await request(app)
        .post('/api/auth/login')
        .send({ email: 'login@example.com', password: 'Password123!' });

      expect(res.status).toBe(200);
      expect(res.body.data.token).toBeDefined();
    });

    it('rejects an incorrect password with 401', async () => {
      await createUserDirect({ email: 'wrongpass@example.com', password: 'Password123!' });

      const res = await request(app)
        .post('/api/auth/login')
        .send({ email: 'wrongpass@example.com', password: 'WrongPassword!' });

      expect(res.status).toBe(401);
    });

    it('rejects a deactivated account with 403', async () => {
      await createUserDirect({ email: 'deactivated@example.com', password: 'Password123!' });
      await User.findOneAndUpdate({ email: 'deactivated@example.com' }, { isActive: false });

      const res = await request(app)
        .post('/api/auth/login')
        .send({ email: 'deactivated@example.com', password: 'Password123!' });

      expect(res.status).toBe(403);
    });
  });

  describe('GET /api/auth/me', () => {
    it('returns 401 with no token', async () => {
      const res = await request(app).get('/api/auth/me');
      expect(res.status).toBe(401);
    });

    it('returns the current user with a valid token', async () => {
      await createUserDirect({ email: 'me@example.com', password: 'Password123!' });
      const loginRes = await request(app)
        .post('/api/auth/login')
        .send({ email: 'me@example.com', password: 'Password123!' });
      const token = loginRes.body.data.token;

      const res = await request(app).get('/api/auth/me').set('Authorization', `Bearer ${token}`);

      expect(res.status).toBe(200);
      expect(res.body.data.user.email).toBe('me@example.com');
    });

    it('rejects a malformed/garbage token with 401', async () => {
      const res = await request(app)
        .get('/api/auth/me')
        .set('Authorization', 'Bearer not-a-real-token');
      expect(res.status).toBe(401);
    });
  });
});
