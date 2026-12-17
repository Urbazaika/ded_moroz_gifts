const giftService = require('../../src/services/giftService');
const { Gift } = require('../../src/models');

describe('giftService', () => {
  describe('getAllGifts()', () => {
    it('пустой массив, если подарков нет', async () => {
      expect(await giftService.getAllGifts()).toEqual([]);
    });

    it('возвращает подарки, отсортированные по id', async () => {
      const a = await Gift.create({ title: 'A', priceInPoints: 10 });
      const b = await Gift.create({ title: 'B', priceInPoints: 20 });
      const gifts = await giftService.getAllGifts();
      expect(gifts[0].id).toBeLessThan(gifts[1].id);
    });
  });

  describe('getGiftById()', () => {
    it('возвращает подарок по id', async () => {
      const g = await Gift.create({ title: 'X', priceInPoints: 10 });
      const found = await giftService.getGiftById(g.id);
      expect(found.title).toBe('X');
    });

    it('null при несуществующем id', async () => {
      expect(await giftService.getGiftById(9999)).toBeNull();
    });
  });

  describe('createGift()', () => {
    it('stock=10 по умолчанию', async () => {
      const g = await giftService.createGift({ title: 'T', priceInPoints: 50 });
      expect(g.stock).toBe(10);
    });

    it('imageUrl = default, если не передан', async () => {
      const g = await giftService.createGift({ title: 'T', priceInPoints: 50 });
      expect(g.imageUrl).toBe('/images/default-gift.png');
    });

    it('"Missing fields" без title', async () => {
      await expect(giftService.createGift({ priceInPoints: 50 })).rejects.toThrow('Missing fields');
    });

    it('"Price cannot be negative"', async () => {
      await expect(
        giftService.createGift({ title: 'T', priceInPoints: -5 })
      ).rejects.toThrow('Price cannot be negative');
    });
  });

  describe('updateGift()', () => {
    it('обновляет поля', async () => {
      const g = await Gift.create({ title: 'old', priceInPoints: 10 });
      const u = await giftService.updateGift(g.id, { title: 'new', priceInPoints: 99 });
      expect(u.title).toBe('new');
      expect(u.priceInPoints).toBe(99);
    });

    it('"Gift not found"', async () => {
      await expect(giftService.updateGift(9999, { title: 'x' })).rejects.toThrow('Gift not found');
    });
  });

  describe('deleteGift()', () => {
    it('удаляет', async () => {
      const g = await Gift.create({ title: 'del', priceInPoints: 10 });
      await giftService.deleteGift(g.id);
      expect(await Gift.findByPk(g.id)).toBeNull();
    });

    it('"Gift not found"', async () => {
      await expect(giftService.deleteGift(9999)).rejects.toThrow('Gift not found');
    });
  });
});