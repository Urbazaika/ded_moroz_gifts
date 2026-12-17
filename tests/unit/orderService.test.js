const orderService = require('../../src/services/orderService');
const { User, Gift } = require('../../src/models');

describe('orderService', () => {
  let user, gift;

  beforeEach(async () => {
    user = await User.create({ email: 'u@e.com', passwordHash: 'h', name: 'U', points: 100 });
    gift = await Gift.create({ title: 'G', priceInPoints: 50, stock: 10 });
  });

  describe('createOrder()', () => {
    it('pending + списание баллов + stock-1', async () => {
      const order = await orderService.createOrder(user.id, gift.id);
      expect(order.status).toBe('pending');
      expect((await User.findByPk(user.id)).points).toBe(50);
      expect((await Gift.findByPk(gift.id)).stock).toBe(9);
    });

    it('"Not enough points"', async () => {
      await user.update({ points: 10 });
      await expect(orderService.createOrder(user.id, gift.id)).rejects.toThrow('Not enough points');
    });

    it('"Out of stock"', async () => {
      await gift.update({ stock: 0 });
      await expect(orderService.createOrder(user.id, gift.id)).rejects.toThrow('Out of stock');
    });

    it('"Gift not found"', async () => {
      await expect(orderService.createOrder(user.id, 9999)).rejects.toThrow('Gift not found');
    });

    it('при ошибке баланс и stock не меняются', async () => {
      await gift.update({ stock: 0 });
      try { await orderService.createOrder(user.id, gift.id); } catch {}
      expect((await User.findByPk(user.id)).points).toBe(100);
      expect((await Gift.findByPk(gift.id)).stock).toBe(0);
    });
  });

  describe('getUserOrders()', () => {
    it('только заказы пользователя', async () => {
      const other = await User.create({ email: 'o@e.com', passwordHash: 'h', name: 'O', points: 100 });
      await orderService.createOrder(user.id, gift.id);
      await orderService.createOrder(other.id, gift.id);
      const orders = await orderService.getUserOrders(user.id);
      expect(orders).toHaveLength(1);
    });

    it('пустой массив без заказов', async () => {
      expect(await orderService.getUserOrders(user.id)).toEqual([]);
    });
  });

  describe('cancelOrder()', () => {
    it('cancelled + возврат баллов + stock+1', async () => {
      const order = await orderService.createOrder(user.id, gift.id);
      await orderService.cancelOrder(order.id, user.id);
      expect((await User.findByPk(user.id)).points).toBe(100);
      expect((await Gift.findByPk(gift.id)).stock).toBe(10);
    });

    it('"Cannot cancel delivered"', async () => {
      const order = await orderService.createOrder(user.id, gift.id);
      await order.update({ status: 'delivered' });
      await expect(orderService.cancelOrder(order.id, user.id)).rejects.toThrow('Cannot cancel delivered');
    });

    it('"Already cancelled"', async () => {
      const order = await orderService.createOrder(user.id, gift.id);
      await orderService.cancelOrder(order.id, user.id);
      await expect(orderService.cancelOrder(order.id, user.id)).rejects.toThrow('Already cancelled');
    });

    it('"Access denied"', async () => {
      const other = await User.create({ email: 'o@e.com', passwordHash: 'h', name: 'O', points: 100 });
      const order = await orderService.createOrder(user.id, gift.id);
      await expect(orderService.cancelOrder(order.id, other.id)).rejects.toThrow('Access denied');
    });

    it('"Order not found"', async () => {
      await expect(orderService.cancelOrder(9999, user.id)).rejects.toThrow('Order not found');
    });
  });
});