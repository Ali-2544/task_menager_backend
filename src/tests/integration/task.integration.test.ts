import request from 'supertest';
import app from '../../index';
import { prisma } from '../setup';
import bcrypt from 'bcrypt';
import { TaskStatus } from '@prisma/client';

describe('Task Integration Tests', () => {
  let authToken: string;
  let userId: string;

  beforeEach(async () => {
    // Clean database
    await prisma.task.deleteMany();
    await prisma.user.deleteMany();

    // Create test user and get token
    const hashedPassword = await bcrypt.hash('password123', 10);
    const user = await prisma.user.create({
      data: {
        name: 'Test User',
        email: 'test@example.com',
        password: hashedPassword,
      },
    });

    userId = user.id;

    // Login to get token
    const loginResponse = await request(app)
      .post('/auth/login')
      .send({
        email: 'test@example.com',
        password: 'password123',
      });

    authToken = loginResponse.body.data.token;
  });

  describe('GET /tasks', () => {
    it('should return empty array when no tasks exist', async () => {
      const response = await request(app)
        .get('/tasks')
        .set('Authorization', `Bearer ${authToken}`);

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.data.tasks).toEqual([]);
    });

    it('should return user tasks only', async () => {
      // Create tasks for the user
      await prisma.task.createMany({
        data: [
          {
            title: 'Task 1',
            userId,
            status: TaskStatus.PENDING,
            position: 0,
          },
          {
            title: 'Task 2',
            userId,
            status: TaskStatus.IN_PROGRESS,
            position: 1,
          },
        ],
      });

      const response = await request(app)
        .get('/tasks')
        .set('Authorization', `Bearer ${authToken}`);

      expect(response.status).toBe(200);
      expect(response.body.data.tasks).toHaveLength(2);
    });
  });

  describe('POST /tasks', () => {
    it('should create a new task', async () => {
      const response = await request(app)
        .post('/tasks')
        .set('Authorization', `Bearer ${authToken}`)
        .send({
          title: 'New Task',
          description: 'Task description',
        });

      expect(response.status).toBe(201);
      expect(response.body.success).toBe(true);
      expect(response.body.data.title).toBe('New Task');
      expect(response.body.data.userId).toBe(userId);
    });

    it('should return 401 without token', async () => {
      const response = await request(app)
        .post('/tasks')
        .send({
          title: 'New Task',
        });

      expect(response.status).toBe(401);
    });
  });

  describe('PATCH /tasks/:id', () => {
    it('should update task status and position', async () => {
      const task = await prisma.task.create({
        data: {
          title: 'Test Task',
          userId,
          status: TaskStatus.PENDING,
          position: 0,
        },
      });

      const response = await request(app)
        .patch(`/tasks/${task.id}`)
        .set('Authorization', `Bearer ${authToken}`)
        .send({
          status: 'in-progress',
          position: 5,
        });

      expect(response.status).toBe(200);
      expect(response.body.data.status).toBe('IN_PROGRESS');
      expect(response.body.data.position).toBe(5);
    });
  });

  describe('DELETE /tasks/:id', () => {
    it('should delete task', async () => {
      const task = await prisma.task.create({
        data: {
          title: 'Test Task',
          userId,
          status: TaskStatus.PENDING,
          position: 0,
        },
      });

      const response = await request(app)
        .delete(`/tasks/${task.id}`)
        .set('Authorization', `Bearer ${authToken}`);

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);

      // Verify task is deleted
      const deletedTask = await prisma.task.findUnique({
        where: { id: task.id },
      });
      expect(deletedTask).toBeNull();
    });
  });
});

