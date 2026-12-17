const request = require('supertest');
const app = require('../../src/app');

describe('Auth API', () => {
  describe('POST /api/auth/register', () => {
    it('201 + id, email, name, token', async () => {
      const res = await request(app).post('/api/auth/register').send({
        email: 'a@e.com', password: '123456', name: 'A',
      });
      expect(res.status).toBe(201);
      expect(res.body).toMatchObject({ email: 'a@e.com', name: 'A' });
      expect(res.body.id).toBeDefined();
      expect(res.body.token).toBeDefined();
    });

    it('400 при дублирующемся email', async () => {
      await request(app).post('/api/auth/register').send({ email: 'd@e.com', password: '123456', name: 'A' });
      const res = await request(app).post('/api/auth/register').send({ email: 'd@e.com', password: '123456', name: 'B' });
      expect(res.status).toBe(400);
    });

    it('400 при коротком пароле', async () => {
      const res = await request(app).post('/api/auth/register').send({ email: 's@e.com', password: '12', name: 'A' });
      expect(res.status).toBe(400);
    });
  });

  describe('POST /api/auth/login', () => {
    beforeEach(async () => {
      await request(app).post('/api/auth/register').send({ email: 'l@e.com', password: '123456', name: 'A' });
    });

    it('200 + JWT при корректных данных', async () => {
      const res = await request(app).post('/api/auth/login').send({ email: 'l@e.com', password: '123456' });
      expect(res.status).toBe(200);
      expect(res.body.token).toBeDefined();
    });

    it('401 при неверном пароле', async () => {
      const res = await request(app).post('/api/auth/login').send({ email: 'l@e.com', password: 'bad' });
      expect(res.status).toBe(401);
    });
  });

  describe('POST /api/auth/logout', () => {
    it('200 и очищает cookie', async () => {
      const res = await request(app).post('/api/auth/logout');
      expect(res.status).toBe(200);
      const setCookie = res.headers['set-cookie']?.[0] || '';
      expect(setCookie.toLowerCase()).toContain('token=');
    });
  });
});