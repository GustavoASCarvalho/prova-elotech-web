import { Component, OnInit, inject } from '@angular/core';
import { Router } from '@angular/router';

import { TaskApiService } from '../../../core/services/task-api.service';

@Component({
  selector: 'app-project-list-page',
  standalone: true,
  templateUrl: './project-list-page.component.html',
})
export class ProjectListPageComponent implements OnInit {
  private readonly router = inject(Router);
  protected readonly api = inject(TaskApiService);

  ngOnInit(): void {
    void this.api.loadProjects();
  }

  protected async loadProjects(): Promise<void> {
    await this.api.loadProjects();
  }

  protected async editProject(id: number): Promise<void> {
    await this.router.navigate(['/projects/edit', id]);
  }
}
