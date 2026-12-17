const authService = require('../../src/services/authService');

describe('authService', () => {
  describe('register()', () => {
    it('успешно создаёт пользователя и возвращает { user, token }', async () => {
      const result = await authService.register({
        email: 'test@example.com', password: '123456', name: 'Тест',
      });
      expect(result).toHaveProperty('user');
      expect(result).toHaveProperty('token');
      expect(result.user.email).toBe('test@example.com');
    });

    it('выбрасывает "Email already used" при дублирующемся email', async () => {
      await authService.register({ email: 'dup@example.com', password: '123456', name: 'A' });
      await expect(
        authService.register({ email: 'dup@example.com', password: '123456', name: 'B' })
      ).rejects.toThrow('Email already used');
    });

    it('выбрасывает "Password too short" при коротком пароле', async () => {
      await expect(
        authService.register({ email: 'x@example.com', password: '123', name: 'A' })
      ).rejects.toThrow('Password too short');
    });

    it('новому пользователю начисляется 100 баллов', async () => {
      const { user } = await authService.register({
        email: 'p@example.com', password: '123456', name: 'A',
      });
      expect(user.points).toBe(100);
    });
  });

  describe('login()', () => {
    beforeEach(async () => {
      await authService.register({ email: 'l@example.com', password: '123456', name: 'A' });
    });

    it('возвращает JWT при корректных данных', async () => {
      const { token } = await authService.login({ email: 'l@example.com', password: '123456' });
      expect(typeof token).toBe('string');
    });

    it('выбрасывает "User not found"', async () => {
      await expect(
        authService.login({ email: 'no@example.com', password: '123456' })
      ).rejects.toThrow('User not found');
    });

    it('выбрасывает "Invalid password"', async () => {
      await expect(
        authService.login({ email: 'l@example.com', password: 'wrong' })
      ).rejects.toThrow('Invalid password');
    });
  });

  describe('verifyToken()', () => {
    it('возвращает payload с id для валидного токена', async () => {
      const { token } = await authService.register({
        email: 'v@example.com', password: '123456', name: 'A',
      });
      const payload = authService.verifyToken(token);
      expect(payload).toHaveProperty('id');
    });
  });
});