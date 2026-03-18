import { Component, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';

import { TaskApiService } from '../../../core/services/task-api.service';

@Component({
  selector: 'app-project-form-page',
  standalone: true,
  imports: [FormsModule],
  templateUrl: './project-form-page.component.html',
})
export class ProjectFormPageComponent {
  protected readonly api = inject(TaskApiService);

  protected form = {
    name: '',
    description: '',
  };

  protected async submit(): Promise<void> {
    await this.api.createProject(this.form);
    this.form = { name: '', description: '' };
  }
}
