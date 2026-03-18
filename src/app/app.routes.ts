import { Routes } from '@angular/router';
import { authGuard } from './core/guards/auth.guard';

export const routes: Routes = [
  {
    path: '',
    pathMatch: 'full',
    redirectTo: 'login',
  },
  {
    path: 'login',
    loadComponent: () =>
      import('./features/auth/login/login-page.component').then((m) => m.LoginPageComponent),
  },
  {
    path: 'register',
    loadComponent: () =>
      import('./features/auth/register/register-page.component').then(
        (m) => m.RegisterPageComponent,
      ),
  },
  {
    path: 'projects/list',
    canActivate: [authGuard],
    loadComponent: () =>
      import('./features/projects/list/project-list-page.component').then(
        (m) => m.ProjectListPageComponent,
      ),
  },
  {
    path: 'projects/form',
    canActivate: [authGuard],
    loadComponent: () =>
      import('./features/projects/form/project-form-page.component').then(
        (m) => m.ProjectFormPageComponent,
      ),
  },
  {
    path: 'projects/edit/:id',
    canActivate: [authGuard],
    loadComponent: () =>
      import('./features/projects/edit/project-edit-page.component').then(
        (m) => m.ProjectEditPageComponent,
      ),
  },
  {
    path: 'tasks/list',
    canActivate: [authGuard],
    loadComponent: () =>
      import('./features/tasks/list/task-list-page.component').then((m) => m.TaskListPageComponent),
  },
  {
    path: 'tasks/form',
    canActivate: [authGuard],
    loadComponent: () =>
      import('./features/tasks/form/task-form-page.component').then((m) => m.TaskFormPageComponent),
  },
  {
    path: 'tasks/edit/:id',
    canActivate: [authGuard],
    loadComponent: () =>
      import('./features/tasks/edit/task-edit-page.component').then((m) => m.TaskEditPageComponent),
  },
  {
    path: '**',
    redirectTo: 'login',
  },
];
