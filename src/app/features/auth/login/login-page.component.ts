import { Component, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';

import { AuthService } from '../../../core/services/auth.service';

@Component({
  selector: 'app-login-page',
  standalone: true,
  imports: [FormsModule],
  templateUrl: './login-page.component.html',
})
export class LoginPageComponent {
  private readonly router = inject(Router);
  protected readonly auth = inject(AuthService);

  protected form = {
    email: '',
    password: '',
  };

  protected async submit(): Promise<void> {
    await this.auth.login(this.form);
    if (this.auth.isAuthenticated()) {
      await this.router.navigateByUrl('/tasks/list');
    }
  }
}
