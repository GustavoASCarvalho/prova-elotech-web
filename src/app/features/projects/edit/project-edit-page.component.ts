import { Component, OnInit, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';

import { TaskApiService } from '../../../core/services/task-api.service';

@Component({
  selector: 'app-project-edit-page',
  standalone: true,
  imports: [FormsModule],
  templateUrl: './project-edit-page.component.html',
})
export class ProjectEditPageComponent implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  protected readonly api = inject(TaskApiService);

  protected projectId = 0;
  protected form = {
    name: '',
    description: '',
  };

  ngOnInit(): void {
    void this.loadProject();
  }

  private async loadProject(): Promise<void> {
    const id = Number(this.route.snapshot.paramMap.get('id'));
    if (!id) {
      await this.router.navigateByUrl('/projects/list');
      return;
    }

    this.projectId = id;
    try {
      const project = await this.api.findProjectById(id);
      this.form = {
        name: project.name,
        description: project.description ?? '',
      };
    } catch {
      await this.router.navigateByUrl('/projects/list');
    }
  }

  protected async submit(): Promise<void> {
    await this.api.updateProject(this.projectId, this.form);
    await this.router.navigateByUrl('/projects/list');
  }
}
