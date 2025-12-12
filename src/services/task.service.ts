import { PrismaClient, Prisma } from '@prisma/client';
import { NotFoundError, ForbiddenError, ValidationError } from '../utils/errors';
import { logger } from '../utils/logger';
import { CreateTaskInput, UpdateTaskInput, GetTasksQuery } from '../validators/task.validator';

const prisma = new PrismaClient();

const mapStatusToString = (status?: string): string => {
  if (!status) return 'PENDING';
  const statusMap: Record<string, string> = {
    pending: 'PENDING',
    'in-progress': 'IN_PROGRESS',
    completed: 'COMPLETED',
  };
  return statusMap[status.toLowerCase()] || 'PENDING';
};

export class TaskService {
  async getTasks(userId: string, filters: GetTasksQuery) {
    const {
      status,
      search,
      page = 1,
      limit = 50,
      sortBy = 'position',
      sortOrder = 'asc',
    } = filters;

    const skip = (page - 1) * limit;
    const take = Math.min(limit, 100); // Max 100 items per page

    // Build where clause
    const where: Prisma.TaskWhereInput = {
      userId,
      ...(status && { status: mapStatusToString(status) }),
      ...(search && {
        OR: [
          { title: { contains: search, mode: 'insensitive' } },
          { description: { contains: search, mode: 'insensitive' } },
        ],
      }),
    };

    // Build orderBy clause
    const orderBy: Prisma.TaskOrderByWithRelationInput = {};
    if (sortBy === 'dueDate') {
      orderBy.dueDate = sortOrder;
    } else if (sortBy === 'createdAt') {
      orderBy.createdAt = sortOrder;
    } else {
      orderBy.position = sortOrder;
    }

    const [tasks, total] = await Promise.all([
      prisma.task.findMany({
        where,
        skip,
        take,
        orderBy,
      }),
      prisma.task.count({ where }),
    ]);

    return {
      tasks,
      pagination: {
        page,
        limit: take,
        total,
        totalPages: Math.ceil(total / take),
      },
    };
  }

  async getTaskById(taskId: string, userId: string) {
    const task = await prisma.task.findUnique({
      where: { id: taskId },
    });

    if (!task) {
      throw new NotFoundError('Task not found');
    }

    if (task.userId !== userId) {
      throw new ForbiddenError('You do not have access to this task');
    }

    return task;
  }

  async createTask(userId: string, input: CreateTaskInput) {
    const { title, description, status, dueDate, position } = input;

    // Get max position for user's tasks
    const maxPositionTask = await prisma.task.findFirst({
      where: { userId },
      orderBy: { position: 'desc' },
      select: { position: true },
    });

    const taskPosition = position ?? (maxPositionTask ? maxPositionTask.position + 1 : 0);

    const task = await prisma.task.create({
      data: {
        title,
        description,
        status: status ? mapStatusToString(status) : 'PENDING',
        dueDate: dueDate ? (dueDate instanceof Date ? dueDate : new Date(dueDate)) : null,
        position: taskPosition,
        userId,
      },
    });

    logger.info('Task created', { taskId: task.id, userId });

    return task;
  }

  async updateTask(taskId: string, userId: string, input: UpdateTaskInput) {
    // Verify task exists and belongs to user
    const existingTask = await this.getTaskById(taskId, userId);

    const updateData: Prisma.TaskUpdateInput = {};

    if (input.title !== undefined) {
      updateData.title = input.title;
    }
    if (input.description !== undefined) {
      updateData.description = input.description;
    }
    if (input.status !== undefined) {
      updateData.status = mapStatusToString(input.status);
    }
    if (input.dueDate !== undefined) {
      updateData.dueDate = input.dueDate ? (input.dueDate instanceof Date ? input.dueDate : new Date(input.dueDate)) : null;
    }
    if (input.position !== undefined) {
      updateData.position = input.position;
    }

    const task = await prisma.task.update({
      where: { id: taskId },
      data: updateData,
    });

    logger.info('Task updated', { taskId: task.id, userId });

    return task;
  }

  async patchTask(taskId: string, userId: string, input: Partial<UpdateTaskInput>) {
    // Verify task exists and belongs to user
    await this.getTaskById(taskId, userId);

    const updateData: Prisma.TaskUpdateInput = {};

    if (input.title !== undefined) {
      updateData.title = input.title;
    }
    if (input.description !== undefined) {
      updateData.description = input.description;
    }
    if (input.status !== undefined) {
      updateData.status = mapStatusToString(input.status);
    }
    if (input.dueDate !== undefined) {
      updateData.dueDate = input.dueDate ? (input.dueDate instanceof Date ? input.dueDate : new Date(input.dueDate)) : null;
    }
    if (input.position !== undefined) {
      updateData.position = input.position;
    }

    const task = await prisma.task.update({
      where: { id: taskId },
      data: updateData,
    });

    logger.info('Task patched', { taskId: task.id, userId });

    return task;
  }

  async deleteTask(taskId: string, userId: string) {
    // Verify task exists and belongs to user
    await this.getTaskById(taskId, userId);

    await prisma.task.delete({
      where: { id: taskId },
    });

    logger.info('Task deleted', { taskId, userId });
  }
}

export const taskService = new TaskService();

