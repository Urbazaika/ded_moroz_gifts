const request = require('supertest');
const bcrypt = require('bcryptjs');
const app = require('../../src/app');
const { User } = require('../../src/models');

describe('Profile API', () => {
  let token;

  beforeEach(async () => {
    const hash = bcrypt.hashSync('123456', 10);
    await User.create({ email: 'p@e.com', passwordHash: hash, name: 'P', points: 100 });
    const res = await request(app).post('/api/auth/login').send({ email: 'p@e.com', password: '123456' });
    token = res.body.token;
  });

  it('GET /api/me → 200 и данные', async () => {
    const res = await request(app).get('/api/me').set('Cookie', 'token=' + token);
    expect(res.status).toBe(200);
    expect(res.body).toMatchObject({ email: 'p@e.com', name: 'P', points: 100 });
    expect(res.body.id).toBeDefined();
  });

  it('не возвращает passwordHash', async () => {
    const res = await request(app).get('/api/me').set('Cookie', 'token=' + token);
    expect(res.body.passwordHash).toBeUndefined();
  });

  it('401 без авторизации', async () => {
    const res = await request(app).get('/api/me');
    expect(res.status).toBe(401);
  });
});
