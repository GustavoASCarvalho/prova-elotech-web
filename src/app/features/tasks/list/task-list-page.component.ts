import { Component, DestroyRef, OnInit, inject } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { Subject, debounceTime, distinctUntilChanged, map } from 'rxjs';

import { TaskApiService } from '../../../core/services/task-api.service';

@Component({
  selector: 'app-task-list-page',
  standalone: true,
  imports: [FormsModule],
  templateUrl: './task-list-page.component.html',
})
export class TaskListPageComponent implements OnInit {
  private readonly router = inject(Router);
  private readonly destroyRef = inject(DestroyRef);
  private readonly textSearchChanges = new Subject<string>();
  protected readonly api = inject(TaskApiService);

  protected searchMode: 'text' | 'filters' = 'filters';
  protected textSearch = '';
  protected page = 0;
  protected size = 20;

  protected filters = {
    status: '',
    priority: '',
    assigneeId: '',
    deadlineFrom: '',
    deadlineTo: '',
    sortBy: 'deadline',
    sortDir: 'asc',
  };

  ngOnInit(): void {
    this.textSearchChanges
      .pipe(
        map((value) => value.trim()),
        debounceTime(300),
        distinctUntilChanged(),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe((text) => {
        if (this.searchMode !== 'text') {
          return;
        }
        this.page = 0;
        void this.performTextSearch(text);
      });

    void this.loadTasks();
  }

  protected async loadTasks(): Promise<void> {
    if (this.searchMode === 'text') {
      await this.performTextSearch(this.textSearch.trim());
      return;
    }

    await this.api.loadTasksByFilters({
      status: this.filters.status || undefined,
      priority: this.filters.priority || undefined,
      assigneeId: this.filters.assigneeId ? Number(this.filters.assigneeId) : undefined,
      deadlineFrom: this.filters.deadlineFrom
        ? new Date(this.filters.deadlineFrom).toISOString()
        : undefined,
      deadlineTo: this.filters.deadlineTo
        ? new Date(this.filters.deadlineTo).toISOString()
        : undefined,
      sortBy: this.filters.sortBy || undefined,
      sortDir: this.filters.sortDir || undefined,
      page: this.page,
      size: this.size,
    });
    this.page = this.api.tasksCurrentPage();
  }

  protected setMode(mode: 'text' | 'filters'): void {
    this.searchMode = mode;
    this.page = 0;
    if (mode === 'text') {
      this.textSearchChanges.next(this.textSearch);
    }
  }

  protected onTextSearchChange(value: string): void {
    this.textSearch = value;
    this.textSearchChanges.next(value);
  }

  protected async search(): Promise<void> {
    this.page = 0;
    await this.loadTasks();
  }

  protected async goToPage(page: number): Promise<void> {
    if (page < 0 || page >= this.api.tasksTotalPages()) {
      return;
    }
    this.page = page;
    await this.loadTasks();
  }

  protected async changePageSize(): Promise<void> {
    this.page = 0;
    await this.loadTasks();
  }

  protected async editTask(id: number): Promise<void> {
    await this.router.navigate(['/tasks/edit', id]);
  }

  private async performTextSearch(text: string): Promise<void> {
    if (!text) {
      this.api.tasks.set([]);
      this.api.tasksCurrentPage.set(0);
      this.api.tasksTotal.set(0);
      this.api.tasksTotalPages.set(0);
      this.api.feedback.set('Informe um texto para buscar.');
      return;
    }

    await this.api.searchTasksByText(text, this.page, this.size);
    this.page = this.api.tasksCurrentPage();
  }
}
