const request = require('supertest');
const app = require('../src/app');

describe('CollabDocs API - Health & Auth Guards', () => {
  test('GET /api/health returns 200 ok', async () => {
    const res = await request(app).get('/api/health');
    expect(res.statusCode).toBe(200);
    expect(res.body.status).toBe('ok');
  });

  test('GET /api/documents without token returns 401', async () => {
    const res = await request(app).get('/api/documents');
    expect(res.statusCode).toBe(401);
    expect(res.body.message).toMatch(/Authentication required/i);
  });

  test('POST /api/auth/register with missing fields returns 400', async () => {
    const res = await request(app)
      .post('/api/auth/register')
      .send({ email: 'test@example.com' });
    expect(res.statusCode).toBe(400);
  });

  test('POST /api/auth/login with missing fields returns 400', async () => {
    const res = await request(app)
      .post('/api/auth/login')
      .send({ email: 'test@example.com' });
    expect(res.statusCode).toBe(400);
  });

  test('PATCH /api/documents/:id/share/:userId without token returns 401', async () => {
    const res = await request(app)
      .patch('/api/documents/507f1f77bcf86cd799439011/share/507f1f77bcf86cd799439012')
      .send({ role: 'editor' });
    expect(res.statusCode).toBe(401);
    expect(res.body.message).toMatch(/Authentication required/i);
  });

  test('GET /api/documents/:id/comments without token returns 401', async () => {
    const res = await request(app).get('/api/documents/507f1f77bcf86cd799439011/comments');
    expect(res.statusCode).toBe(401);
  });

  test('GET /api/documents/:id/versions without token returns 401', async () => {
    const res = await request(app).get('/api/documents/507f1f77bcf86cd799439011/versions');
    expect(res.statusCode).toBe(401);
  });

  test('POST /api/documents/upload without token returns 401', async () => {
    const res = await request(app).post('/api/documents/upload');
    expect(res.statusCode).toBe(401);
  });

  test('GET /api/unknown-route returns 404', async () => {
    const res = await request(app).get('/api/unknown-route');
    expect(res.statusCode).toBe(404);
  });
});
