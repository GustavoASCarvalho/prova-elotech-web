import { Component, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';

import { AuthService } from '../../../core/services/auth.service';

@Component({
  selector: 'app-register-page',
  standalone: true,
  imports: [FormsModule],
  templateUrl: './register-page.component.html',
})
export class RegisterPageComponent {
  private readonly router = inject(Router);
  protected readonly auth = inject(AuthService);

  protected form = {
    name: '',
    email: '',
    password: '',
  };

  protected async submit(): Promise<void> {
    await this.auth.register(this.form);
    if (this.auth.isAuthenticated()) {
      await this.router.navigateByUrl('/tasks/list');
    }
  }
}
