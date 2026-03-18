import { Component, OnInit, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';

import { TaskPriority, TaskStatus } from '../../../core/models/api.models';
import { TaskApiService } from '../../../core/services/task-api.service';

@Component({
  selector: 'app-task-edit-page',
  standalone: true,
  imports: [FormsModule],
  templateUrl: './task-edit-page.component.html',
})
export class TaskEditPageComponent implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  protected readonly api = inject(TaskApiService);

  protected taskId = 0;
  protected form = {
    title: '',
    description: '',
    projectId: '',
    assigneeId: '',
    status: 'TODO' as TaskStatus,
    priority: 'MEDIUM' as TaskPriority,
    deadline: '',
  };

  ngOnInit(): void {
    void this.loadTask();
  }

  private async loadTask(): Promise<void> {
    await this.api.loadProjects();

    const id = Number(this.route.snapshot.paramMap.get('id'));
    if (!id) {
      await this.router.navigateByUrl('/tasks/list');
      return;
    }

    this.taskId = id;
    try {
      const task = await this.api.findTaskById(id);
      this.form = {
        title: task.title,
        description: task.description ?? '',
        projectId: String(task.projectId),
        assigneeId: task.assigneeId ? String(task.assigneeId) : '',
        status: task.status,
        priority: task.priority,
        deadline: task.deadline ? task.deadline.slice(0, 16) : '',
      };
    } catch {
      await this.router.navigateByUrl('/tasks/list');
    }
  }

  protected async submit(): Promise<void> {
    const payload = {
      title: this.form.title,
      description: this.form.description,
      projectId: Number(this.form.projectId),
      status: this.form.status,
      priority: this.form.priority,
      ...(this.form.assigneeId ? { assigneeId: Number(this.form.assigneeId) } : {}),
      ...(this.form.deadline ? { deadline: new Date(this.form.deadline).toISOString() } : {}),
    };

    await this.api.updateTask(this.taskId, payload);
    await this.router.navigateByUrl('/tasks/list');
  }
}
