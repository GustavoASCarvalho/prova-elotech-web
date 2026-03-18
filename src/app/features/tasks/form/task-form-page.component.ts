import { Component, OnInit, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';

import { TaskPriority, TaskStatus } from '../../../core/models/api.models';
import { TaskApiService } from '../../../core/services/task-api.service';

@Component({
  selector: 'app-task-form-page',
  standalone: true,
  imports: [FormsModule],
  templateUrl: './task-form-page.component.html',
})
export class TaskFormPageComponent implements OnInit {
  protected readonly api = inject(TaskApiService);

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
    void this.api.loadProjects();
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

    await this.api.createTask(payload);

    this.form = {
      title: '',
      description: '',
      projectId: '',
      assigneeId: '',
      status: 'TODO',
      priority: 'MEDIUM',
      deadline: '',
    };
  }
}
