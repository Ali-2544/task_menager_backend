import { taskService } from '../../services/task.service';
import { PrismaClient, TaskStatus } from '@prisma/client';
import { NotFoundError, ForbiddenError } from '../../utils/errors';

jest.mock('@prisma/client');

describe('TaskService', () => {
  let prisma: jest.Mocked<PrismaClient>;

  beforeEach(() => {
    prisma = new PrismaClient() as jest.Mocked<PrismaClient>;
    jest.clearAllMocks();
  });

  describe('getTaskById', () => {
    it('should return task if it belongs to user', async () => {
      const taskId = 'task-id';
      const userId = 'user-id';

      (prisma.task.findUnique as jest.Mock).mockResolvedValue({
        id: taskId,
        userId,
        title: 'Test Task',
      });

      const task = await taskService.getTaskById(taskId, userId);

      expect(task.id).toBe(taskId);
      expect(task.userId).toBe(userId);
    });

    it('should throw NotFoundError if task does not exist', async () => {
      const taskId = 'non-existent-id';
      const userId = 'user-id';

      (prisma.task.findUnique as jest.Mock).mockResolvedValue(null);

      await expect(taskService.getTaskById(taskId, userId)).rejects.toThrow(NotFoundError);
    });

    it('should throw ForbiddenError if task belongs to different user', async () => {
      const taskId = 'task-id';
      const userId = 'user-id';
      const otherUserId = 'other-user-id';

      (prisma.task.findUnique as jest.Mock).mockResolvedValue({
        id: taskId,
        userId: otherUserId,
        title: 'Test Task',
      });

      await expect(taskService.getTaskById(taskId, userId)).rejects.toThrow(ForbiddenError);
    });
  });

  describe('createTask', () => {
    it('should create task with default position', async () => {
      const userId = 'user-id';
      const input = {
        title: 'New Task',
        description: 'Task description',
      };

      (prisma.task.findFirst as jest.Mock).mockResolvedValue(null);
      (prisma.task.create as jest.Mock).mockResolvedValue({
        id: 'task-id',
        userId,
        ...input,
        status: TaskStatus.PENDING,
        position: 0,
      });

      const task = await taskService.createTask(userId, input);

      expect(task.title).toBe(input.title);
      expect(task.userId).toBe(userId);
      expect(prisma.task.create).toHaveBeenCalled();
    });
  });
});

