export interface AuthResponse {
  token: string;
  tokenType: string;
  userId: number;
  email: string;
  role: string;
}

export interface ProjectResponse {
  id: number;
  name: string;
  description?: string;
  ownerId: number;
}

export type TaskStatus = 'TODO' | 'IN_PROGRESS' | 'DONE';

export type TaskPriority = 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';

export interface TaskResponse {
  id: number;
  title: string;
  description?: string;
  projectId: number;
  assigneeId?: number;
  status: TaskStatus;
  priority: TaskPriority;
  deadline?: string;
}

export interface PagedResponse<T> {
  content: T[];
  total: number;
  currentPage: number;
  totalPages: number;
}

export interface RegisterRequest {
  name: string;
  email: string;
  password: string;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface ProjectCreateRequest {
  name: string;
  description?: string;
}

export interface TaskCreateRequest {
  title: string;
  description?: string;
  projectId: number;
  assigneeId?: number;
  status: TaskStatus;
  priority: TaskPriority;
  deadline?: string;
}
