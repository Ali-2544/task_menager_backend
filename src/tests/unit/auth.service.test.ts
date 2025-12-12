import { authService } from '../../services/auth.service';
import { PrismaClient } from '@prisma/client';
import { hashPassword } from '../../utils/bcrypt';

jest.mock('@prisma/client');
jest.mock('../../utils/jwt', () => ({
  generateTokenPair: jest.fn(() => ({
    accessToken: 'mock-access-token',
    refreshToken: 'mock-refresh-token',
  })),
}));

describe('AuthService', () => {
  let prisma: jest.Mocked<PrismaClient>;

  beforeEach(() => {
    prisma = new PrismaClient() as jest.Mocked<PrismaClient>;
    jest.clearAllMocks();
  });

  describe('register', () => {
    it('should register a new user successfully', async () => {
      const input = {
        name: 'Test User',
        email: 'test@example.com',
        password: 'password123',
      };

      (prisma.user.findUnique as jest.Mock).mockResolvedValue(null);
      (prisma.user.create as jest.Mock).mockResolvedValue({
        id: 'user-id',
        name: input.name,
        email: input.email,
        createdAt: new Date(),
        updatedAt: new Date(),
      });

      const result = await authService.register(input);

      expect(result.user.email).toBe(input.email);
      expect(result.token).toBeDefined();
      expect(prisma.user.findUnique).toHaveBeenCalledWith({ where: { email: input.email } });
      expect(prisma.user.create).toHaveBeenCalled();
    });

    it('should throw error if user already exists', async () => {
      const input = {
        name: 'Test User',
        email: 'test@example.com',
        password: 'password123',
      };

      (prisma.user.findUnique as jest.Mock).mockResolvedValue({
        id: 'existing-user-id',
        email: input.email,
      });

      await expect(authService.register(input)).rejects.toThrow('User with this email already exists');
    });
  });

  describe('login', () => {
    it('should login user with valid credentials', async () => {
      const input = {
        email: 'test@example.com',
        password: 'password123',
      };

      const hashedPassword = await hashPassword(input.password);

      (prisma.user.findUnique as jest.Mock).mockResolvedValue({
        id: 'user-id',
        email: input.email,
        name: 'Test User',
        password: hashedPassword,
      });

      const result = await authService.login(input);

      expect(result.user.email).toBe(input.email);
      expect(result.token).toBeDefined();
    });

    it('should throw error with invalid email', async () => {
      const input = {
        email: 'wrong@example.com',
        password: 'password123',
      };

      (prisma.user.findUnique as jest.Mock).mockResolvedValue(null);

      await expect(authService.login(input)).rejects.toThrow('Invalid email or password');
    });
  });
});

