import request from 'supertest';
import app from '../app.js';
import { connectTestDB, clearTestDB, disconnectTestDB } from './testDb.js';
import { createUserDirect, loginAndGetToken } from './helpers.js';

beforeAll(connectTestDB);
afterEach(clearTestDB);
afterAll(disconnectTestDB);

async function makeEditorToken() {
  await createUserDirect({ email: 'editor@example.com', role: 'editor' });
  return loginAndGetToken('editor@example.com');
}

async function makeViewerToken() {
  await createUserDirect({ email: 'viewer@example.com', role: 'viewer' });
  return loginAndGetToken('viewer@example.com');
}

describe('Posts API', () => {
  describe('RBAC', () => {
    it('rejects an unauthenticated create with 401', async () => {
      const res = await request(app)
        .post('/api/posts')
        .send({ content: 'Hello world', platforms: ['x'] });
      expect(res.status).toBe(401);
    });

    it('rejects a viewer trying to create a post with 403', async () => {
      const token = await makeViewerToken();
      const res = await request(app)
        .post('/api/posts')
        .set('Authorization', `Bearer ${token}`)
        .send({ content: 'Hello world', platforms: ['x'] });
      expect(res.status).toBe(403);
    });

    it('allows an editor to create a post', async () => {
      const token = await makeEditorToken();
      const res = await request(app)
        .post('/api/posts')
        .set('Authorization', `Bearer ${token}`)
        .send({ content: 'Hello world', platforms: ['x'] });
      expect(res.status).toBe(201);
      expect(res.body.data.post.status).toBe('draft');
    });

    it('allows a viewer to read the post list', async () => {
      const token = await makeViewerToken();
      const res = await request(app).get('/api/posts').set('Authorization', `Bearer ${token}`);
      expect(res.status).toBe(200);
      expect(Array.isArray(res.body.data.posts)).toBe(true);
    });
  });

  describe('Platform validation', () => {
    it('rejects a post with no platforms selected', async () => {
      const token = await makeEditorToken();
      const res = await request(app)
        .post('/api/posts')
        .set('Authorization', `Bearer ${token}`)
        .send({ content: 'Hello world', platforms: [] });
      expect(res.status).toBe(400);
    });

    it("rejects content exceeding X's 280-character limit", async () => {
      const token = await makeEditorToken();
      const longContent = 'a'.repeat(281);
      const res = await request(app)
        .post('/api/posts')
        .set('Authorization', `Bearer ${token}`)
        .send({ content: longContent, platforms: ['x'] });
      expect(res.status).toBe(400);
      expect(res.body.message).toMatch(/X \(Twitter\)/);
    });

    it('accepts the same content for LinkedIn, which allows up to 3000 characters', async () => {
      const token = await makeEditorToken();
      const longContent = 'a'.repeat(281); // over X's limit, well under LinkedIn's
      const res = await request(app)
        .post('/api/posts')
        .set('Authorization', `Bearer ${token}`)
        .send({ content: longContent, platforms: ['linkedin'] });
      expect(res.status).toBe(201);
    });

    it('requires scheduledAt when status is "scheduled"', async () => {
      const token = await makeEditorToken();
      const res = await request(app)
        .post('/api/posts')
        .set('Authorization', `Bearer ${token}`)
        .send({ content: 'Launch day!', platforms: ['x'], status: 'scheduled' });
      expect(res.status).toBe(400);
    });
  });

  describe('Duplicate', () => {
    it('creates a copy with status reset to draft', async () => {
      const token = await makeEditorToken();
      const createRes = await request(app)
        .post('/api/posts')
        .set('Authorization', `Bearer ${token}`)
        .send({
          title: 'Original',
          content: 'Copy me',
          platforms: ['instagram'],
          status: 'scheduled',
          scheduledAt: new Date(Date.now() + 86400000).toISOString(),
        });
      const originalId = createRes.body.data.post._id;

      const dupRes = await request(app)
        .post(`/api/posts/${originalId}/duplicate`)
        .set('Authorization', `Bearer ${token}`);

      expect(dupRes.status).toBe(201);
      expect(dupRes.body.data.post.status).toBe('draft');
      expect(dupRes.body.data.post.title).toBe('Original (copy)');
      expect(dupRes.body.data.post._id).not.toBe(originalId);
    });
  });
});
