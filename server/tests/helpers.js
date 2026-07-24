import request from 'supertest';
import app from '../app.js';
import User from '../models/User.js';

/** Creates a user directly via the model, so tests can set up an admin/viewer without going through /register (which always assigns "editor"). */
export async function createUserDirect({
  name = 'Test User',
  email,
  password = 'Password123!',
  role = 'editor',
} = {}) {
  return User.create({ name, email, password, role });
}

/** Logs in and returns the JWT, ready to use as `Authorization: Bearer ${token}`. */
export async function loginAndGetToken(email, password = 'Password123!') {
  const res = await request(app).post('/api/auth/login').send({ email, password });
  return res.body.data.token;
}
