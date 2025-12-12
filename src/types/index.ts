import { Request } from 'express';
import { JwtPayload } from 'jsonwebtoken';

export interface AuthRequest extends Request {
  user?: {
    id: string;
    email: string;
  };
}

export interface JWTPayload extends JwtPayload {
  userId: string;
  email: string;
}

export interface ApiResponse<T = unknown> {
  success: boolean;
  message?: string;
  data?: T;
  errors?: Record<string, string[]>;
}

export interface PaginationParams {
  page?: number;
  limit?: number;
  sortBy?: 'dueDate' | 'createdAt' | 'position';
  sortOrder?: 'asc' | 'desc';
}

export interface TaskFilters extends PaginationParams {
  status?: 'pending' | 'in-progress' | 'completed';
  search?: string;
}

