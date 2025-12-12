import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient({
  datasources: {
    db: {
      url: process.env.TEST_DATABASE_URL || process.env.DATABASE_URL || 'postgresql://test:test@localhost:5432/test_taskmanager?schema=public',
    },
  },
});

beforeAll(async () => {
  // Clean database before tests
  try {
    await prisma.task.deleteMany();
    await prisma.user.deleteMany();
  } catch (error) {
    // Ignore errors if tables don't exist yet
    console.warn('Could not clean database:', error);
  }
});

afterAll(async () => {
  await prisma.$disconnect();
});

export { prisma };

