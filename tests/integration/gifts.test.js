const request = require('supertest');
const app = require('../../src/app');
const { Gift } = require('../../src/models');

describe('Gifts API', () => {
  it('GET /api/gifts → 200 и массив', async () => {
    await Gift.create({ title: 'G1', priceInPoints: 10 });
    await Gift.create({ title: 'G2', priceInPoints: 20 });
    const res = await request(app).get('/api/gifts');
    expect(res.status).toBe(200);
    expect(Array.isArray(res.body)).toBe(true);
    expect(res.body).toHaveLength(2);
  });

  it('GET /api/gifts/:id → 200 и объект', async () => {
    const g = await Gift.create({ title: 'G', priceInPoints: 10 });
    const res = await request(app).get(`/api/gifts/${g.id}`);
    expect(res.status).toBe(200);
    expect(res.body.title).toBe('G');
  });

  it('GET /api/gifts/:id → 404 для несуществующего', async () => {
    const res = await request(app).get('/api/gifts/9999');
    expect(res.status).toBe(404);
  });
});