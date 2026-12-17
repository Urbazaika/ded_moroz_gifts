const request = require('supertest');
const bcrypt = require('bcryptjs');
const app = require('../../src/app');
const { User, Gift } = require('../../src/models');

async function makeUser(email, points) {
  const hash = bcrypt.hashSync('123456', 10);
  const u = await User.create({ email: email, passwordHash: hash, name: 'U', points: points });
  const res = await request(app).post('/api/auth/login').send({ email: email, password: '123456' });
  return { user: u, token: res.body.token };
}

describe('Orders API', () => {
  let token, gift;

  beforeEach(async () => {
    const r = await makeUser('u@e.com', 100);
    token = r.token;
    gift = await Gift.create({ title: 'G', priceInPoints: 50, stock: 10 });
  });

  describe('POST /api/orders', () => {
    it('201 при валидном запросе', async () => {
      const res = await request(app).post('/api/orders').set('Cookie', 'token=' + token).send({ giftId: gift.id });
      expect(res.status).toBe(201);
      expect(res.body.status).toBe('pending');
    });

    it('401 без авторизации', async () => {
      const res = await request(app).post('/api/orders').send({ giftId: gift.id });
      expect(res.status).toBe(401);
    });

    it('400 при недостатке баллов', async () => {
      const poor = await makeUser('poor@e.com', 10);
      const res = await request(app).post('/api/orders').set('Cookie', 'token=' + poor.token).send({ giftId: gift.id });
      expect(res.status).toBe(400);
      expect(res.body.error).toBe('Not enough points');
    });
  });

  describe('GET /api/orders/my', () => {
    it('200 и заказы пользователя', async () => {
      await request(app).post('/api/orders').set('Cookie', 'token=' + token).send({ giftId: gift.id });
      const res = await request(app).get('/api/orders/my').set('Cookie', 'token=' + token);
      expect(res.status).toBe(200);
      expect(res.body).toHaveLength(1);
    });

    it('401 без авторизации', async () => {
      const res = await request(app).get('/api/orders/my');
      expect(res.status).toBe(401);
    });
  });

  describe('DELETE /api/orders/:id', () => {
    it('200 и отменяет заказ', async () => {
      const o = await request(app).post('/api/orders').set('Cookie', 'token=' + token).send({ giftId: gift.id });
      const res = await request(app).delete('/api/orders/' + o.body.id).set('Cookie', 'token=' + token);
      expect(res.status).toBe(200);
      expect(res.body.status).toBe('cancelled');
    });

    it('400 при попытке отменить чужой заказ', async () => {
      const o = await request(app).post('/api/orders').set('Cookie', 'token=' + token).send({ giftId: gift.id });
      const other = await makeUser('other@e.com', 100);
      const res = await request(app).delete('/api/orders/' + o.body.id).set('Cookie', 'token=' + other.token);
      expect(res.status).toBe(400);
      expect(res.body.error).toBe('Access denied');
    });
  });
});
