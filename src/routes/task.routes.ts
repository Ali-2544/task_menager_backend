import { Router } from 'express';
import { taskController } from '../controllers/task.controller';
import { authenticate } from '../middlewares/auth.middleware';
import { validate } from '../middlewares/validation.middleware';
import {
  createTaskSchema,
  updateTaskSchema,
  getTasksQuerySchema,
  taskParamsSchema,
} from '../validators/task.validator';

const router = Router();

// All task routes require authentication
router.use(authenticate);

router.get('/', validate(getTasksQuerySchema), taskController.getTasks.bind(taskController));
router.post('/', validate(createTaskSchema), taskController.createTask.bind(taskController));
router.get('/:id', validate(taskParamsSchema), taskController.getTaskById.bind(taskController));
router.put('/:id', validate(taskParamsSchema), validate(updateTaskSchema), taskController.updateTask.bind(taskController));
router.patch('/:id', validate(taskParamsSchema), validate(updateTaskSchema), taskController.patchTask.bind(taskController));
router.delete('/:id', validate(taskParamsSchema), taskController.deleteTask.bind(taskController));

export default router;

