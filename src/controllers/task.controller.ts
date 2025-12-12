import { Response, NextFunction } from 'express';
import { taskService } from '../services/task.service';
import { ApiResponse, AuthRequest } from '../types';
import { CreateTaskInput, UpdateTaskInput, GetTasksQuery } from '../validators/task.validator';

export class TaskController {
  async getTasks(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const userId = req.user!.id;
      const filters: GetTasksQuery = req.query as unknown as GetTasksQuery;

      const result = await taskService.getTasks(userId, filters);

      const response: ApiResponse = {
        success: true,
        data: result,
      };

      res.status(200).json(response);
    } catch (error) {
      next(error);
    }
  }

  async getTaskById(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const userId = req.user!.id;
      const taskId = req.params.id;

      const task = await taskService.getTaskById(taskId, userId);

      const response: ApiResponse = {
        success: true,
        data: task,
      };

      res.status(200).json(response);
    } catch (error) {
      next(error);
    }
  }

  async createTask(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const userId = req.user!.id;
      const input: CreateTaskInput = req.body;

      const task = await taskService.createTask(userId, input);

      const response: ApiResponse = {
        success: true,
        message: 'Task created successfully',
        data: task,
      };

      res.status(201).json(response);
    } catch (error) {
      next(error);
    }
  }

  async updateTask(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const userId = req.user!.id;
      const taskId = req.params.id;
      const input: UpdateTaskInput = req.body;

      const task = await taskService.updateTask(taskId, userId, input);

      const response: ApiResponse = {
        success: true,
        message: 'Task updated successfully',
        data: task,
      };

      res.status(200).json(response);
    } catch (error) {
      next(error);
    }
  }

  async patchTask(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const userId = req.user!.id;
      const taskId = req.params.id;
      const input: Partial<UpdateTaskInput> = req.body;

      const task = await taskService.patchTask(taskId, userId, input);

      const response: ApiResponse = {
        success: true,
        message: 'Task updated successfully',
        data: task,
      };

      res.status(200).json(response);
    } catch (error) {
      next(error);
    }
  }

  async deleteTask(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const userId = req.user!.id;
      const taskId = req.params.id;

      await taskService.deleteTask(taskId, userId);

      const response: ApiResponse = {
        success: true,
        message: 'Task deleted successfully',
      };

      res.status(200).json(response);
    } catch (error) {
      next(error);
    }
  }
}

export const taskController = new TaskController();

