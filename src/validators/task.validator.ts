import { z } from 'zod';

const taskStatusEnum = z.enum(['pending', 'in-progress', 'completed']);

// Helper to transform date strings
const dateStringTransform = z.preprocess((val) => {
  if (!val || val === '') return undefined;
  if (typeof val === 'string') {
    // Handle YYYY-MM-DD format
    if (/^\d{4}-\d{2}-\d{2}$/.test(val)) {
      return new Date(val + 'T00:00:00.000Z').toISOString();
    }
    // Handle ISO datetime strings
    if (val.includes('T') || val.includes('Z')) {
      return val;
    }
  }
  return val;
}, z.string().datetime().optional());

export const createTaskSchema = z.object({
  body: z.object({
    title: z.string().min(1, 'Title is required').max(200, 'Title must be less than 200 characters'),
    description: z.preprocess(
      (val) => (val === '' ? undefined : val),
      z.string().max(1000, 'Description must be less than 1000 characters').optional()
    ),
    status: taskStatusEnum.optional(),
    dueDate: dateStringTransform,
    position: z.number().int().min(0).optional(),
  }),
});

export const updateTaskSchema = z.object({
  body: z.object({
    title: z.string().min(1, 'Title is required').max(200, 'Title must be less than 200 characters').optional(),
    description: z.string().max(1000, 'Description must be less than 1000 characters').optional(),
    status: taskStatusEnum.optional(),
    dueDate: z.union([z.string().datetime(), z.date()]).optional().nullable(),
    position: z.number().int().min(0).optional(),
  }),
});

export const getTasksQuerySchema = z.object({
  query: z.object({
    status: taskStatusEnum.optional(),
    search: z.string().optional(),
    page: z.string().regex(/^\d+$/).transform(Number).optional(),
    limit: z.string().regex(/^\d+$/).transform(Number).optional(),
    sortBy: z.enum(['dueDate', 'createdAt', 'position']).optional(),
    sortOrder: z.enum(['asc', 'desc']).optional(),
  }),
});

export const taskParamsSchema = z.object({
  params: z.object({
    id: z.string().uuid('Invalid task ID format'),
  }),
});

export type CreateTaskInput = z.infer<typeof createTaskSchema>['body'];
export type UpdateTaskInput = z.infer<typeof updateTaskSchema>['body'];
export type GetTasksQuery = z.infer<typeof getTasksQuerySchema>['query'];

