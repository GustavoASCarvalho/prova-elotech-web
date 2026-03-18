import { HttpClient, HttpHeaders, HttpParams } from '@angular/common/http';
import { Injectable, signal } from '@angular/core';
import { firstValueFrom } from 'rxjs';

import {
  PagedResponse,
  ProjectCreateRequest,
  ProjectResponse,
  TaskCreateRequest,
  TaskPriority,
  TaskResponse,
  TaskStatus,
} from '../models/api.models';
import { AuthService } from './auth.service';

@Injectable({ providedIn: 'root' })
export class TaskApiService {
  constructor(
    private readonly auth: AuthService,
    private readonly http: HttpClient,
  ) {}

  readonly apiBaseUrl = signal('http://localhost:8080');
  readonly feedback = signal('');
  readonly loading = signal(false);

  readonly projects = signal<ProjectResponse[]>([]);
  readonly tasks = signal<TaskResponse[]>([]);
  readonly tasksTotal = signal(0);
  readonly tasksCurrentPage = signal(0);
  readonly tasksTotalPages = signal(0);
  readonly tasksPageSize = signal(20);

  readonly statusOptions: TaskStatus[] = ['TODO', 'IN_PROGRESS', 'DONE'];
  readonly priorityOptions: TaskPriority[] = ['LOW', 'MEDIUM', 'HIGH', 'CRITICAL'];

  async loadProjects(page = 0, size = 20): Promise<void> {
    await this.withLoading(async () => {
      const params = new HttpParams().set('page', page).set('size', size);
      const result = await this.get<PagedResponse<ProjectResponse>>('/api/projects', params);
      this.projects.set(result.content ?? []);
      this.feedback.set(`Projetos carregados: ${result.total ?? this.projects().length}.`);
    });
  }

  async createProject(payload: ProjectCreateRequest): Promise<void> {
    await this.withLoading(async () => {
      await this.post<ProjectResponse>('/api/projects', payload);
      this.feedback.set('Projeto criado com sucesso.');
      await this.loadProjects();
    });
  }

  async updateProject(id: number, payload: ProjectCreateRequest): Promise<void> {
    await this.withLoading(async () => {
      await this.put<ProjectResponse>(`/api/projects/${id}`, payload);
      this.feedback.set('Projeto atualizado com sucesso.');
      await this.loadProjects();
    });
  }

  async findProjectById(id: number): Promise<ProjectResponse> {
    return await this.get<ProjectResponse>(`/api/projects/${id}`);
  }

  async loadTasksByFilters(filters?: {
    status?: string;
    priority?: string;
    assigneeId?: number;
    deadlineFrom?: string;
    deadlineTo?: string;
    sortBy?: string;
    sortDir?: string;
    page?: number;
    size?: number;
  }): Promise<void> {
    await this.withLoading(async () => {
      let params = new HttpParams();
      if (filters?.status) {
        params = params.set('status', filters.status);
      }
      if (filters?.priority) {
        params = params.set('priority', filters.priority);
      }
      if (filters?.assigneeId !== undefined && !Number.isNaN(filters.assigneeId)) {
        params = params.set('assigneeId', filters.assigneeId);
      }
      if (filters?.deadlineFrom) {
        params = params.set('deadlineFrom', filters.deadlineFrom);
      }
      if (filters?.deadlineTo) {
        params = params.set('deadlineTo', filters.deadlineTo);
      }
      if (filters?.sortBy) {
        params = params.set('sortBy', filters.sortBy);
      }
      if (filters?.sortDir) {
        params = params.set('sortDir', filters.sortDir);
      }
      if (filters?.page !== undefined) {
        params = params.set('page', filters.page);
      }
      if (filters?.size !== undefined) {
        params = params.set('size', filters.size);
      }

      const result = await this.get<PagedResponse<TaskResponse>>('/api/tasks', params);
      this.setTasksPage(result, filters?.size ?? 50);
      this.feedback.set(`Tarefas carregadas: ${result.total ?? 0}.`);
    });
  }

  async searchTasksByText(text: string, page = 0, size = 20): Promise<void> {
    await this.withLoading(async () => {
      const params = new HttpParams().set('text', text.trim()).set('page', page).set('size', size);
      const result = await this.get<PagedResponse<TaskResponse>>('/api/tasks/search', params);
      this.setTasksPage(result, size);
      this.feedback.set(`Busca textual retornou ${result.total ?? 0} tarefas.`);
    });
  }

  async loadTasks(filters?: { status?: string; priority?: string }): Promise<void> {
    await this.loadTasksByFilters(filters);
  }

  async createTask(payload: TaskCreateRequest): Promise<void> {
    await this.withLoading(async () => {
      await this.post<TaskResponse>('/api/tasks', payload);
      this.feedback.set('Tarefa criada com sucesso.');
    });
  }

  async updateTask(id: number, payload: TaskCreateRequest): Promise<void> {
    await this.withLoading(async () => {
      await this.put<TaskResponse>(`/api/tasks/${id}`, payload);
      this.feedback.set('Tarefa atualizada com sucesso.');
    });
  }

  async findTaskById(id: number): Promise<TaskResponse> {
    return await this.get<TaskResponse>(`/api/tasks/${id}`);
  }

  private setTasksPage(result: PagedResponse<TaskResponse>, size: number): void {
    this.tasks.set(result.content ?? []);
    this.tasksTotal.set(result.total ?? 0);
    this.tasksCurrentPage.set(result.currentPage ?? 0);
    this.tasksTotalPages.set(result.totalPages ?? 0);
    this.tasksPageSize.set(size);
  }

  private buildHeaders(): HttpHeaders {
    let headers = new HttpHeaders({ 'Content-Type': 'application/json' });
    const authHeader = this.auth.getAuthorizationHeader();
    if (authHeader) {
      headers = headers.set('Authorization', authHeader);
    }
    return headers;
  }

  private async get<T>(path: string, params?: HttpParams): Promise<T> {
    return await firstValueFrom(
      this.http.get<T>(`${this.apiBaseUrl()}${path}`, {
        headers: this.buildHeaders(),
        params,
      }),
    );
  }

  private async post<T>(path: string, body: unknown): Promise<T> {
    return await firstValueFrom(
      this.http.post<T>(`${this.apiBaseUrl()}${path}`, body, {
        headers: this.buildHeaders(),
      }),
    );
  }

  private async put<T>(path: string, body: unknown): Promise<T> {
    return await firstValueFrom(
      this.http.put<T>(`${this.apiBaseUrl()}${path}`, body, {
        headers: this.buildHeaders(),
      }),
    );
  }

  private async withLoading(work: () => Promise<void>): Promise<void> {
    this.loading.set(true);
    try {
      await work();
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Erro inesperado.';
      this.feedback.set(message);
    } finally {
      this.loading.set(false);
    }
  }
}
