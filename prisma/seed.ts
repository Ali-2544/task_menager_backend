import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcrypt';

const prisma = new PrismaClient();

async function main() {
  console.log('Seeding database...');

  // Create demo user
  const hashedPassword = await bcrypt.hash('demo1234', 10);

  const user = await prisma.user.upsert({
    where: { email: 'demo@example.com' },
    update: {},
    create: {
      name: 'Demo User',
      email: 'demo@example.com',
      password: hashedPassword,
    },
  });

  console.log('Created user:', user.email);

  // Create sample tasks
  const tasks = [
    {
      title: 'Complete project documentation',
      description: 'Write comprehensive documentation for the task management API',
      status: 'IN_PROGRESS' as const,
      dueDate: new Date('2024-12-31'),
      position: 0,
      userId: user.id,
    },
    {
      title: 'Review code changes',
      description: 'Review pull requests and provide feedback',
      status: 'PENDING' as const,
      dueDate: new Date('2024-12-25'),
      position: 1,
      userId: user.id,
    },
    {
      title: 'Setup CI/CD pipeline',
      description: 'Configure GitHub Actions for automated testing and deployment',
      status: 'COMPLETED' as const,
      dueDate: new Date('2024-12-20'),
      position: 2,
      userId: user.id,
    },
    {
      title: 'Write unit tests',
      description: 'Add unit tests for all services and controllers',
      status: 'PENDING' as const,
      position: 3,
      userId: user.id,
    },
    {
      title: 'Deploy to production',
      description: 'Deploy the application to production environment',
      status: 'PENDING' as const,
      dueDate: new Date('2025-01-15'),
      position: 4,
      userId: user.id,
    },
  ];

  // Delete existing tasks for the user
  await prisma.task.deleteMany({
    where: { userId: user.id },
  });

  // Create new tasks
  for (const task of tasks) {
    await prisma.task.create({
      data: task,
    });
  }

  console.log(`Created ${tasks.length} sample tasks`);
  console.log('Seeding completed!');
}

main()
  .catch((e) => {
    console.error('Error seeding database:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

