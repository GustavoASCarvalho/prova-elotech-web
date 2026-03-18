import { HttpClient } from '@angular/common/http';
import { Injectable, signal } from '@angular/core';
import { firstValueFrom } from 'rxjs';

import { AuthResponse, LoginRequest, RegisterRequest } from '../models/api.models';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly storageKey = 'auth_token';

  readonly apiBaseUrl = signal('http://localhost:8080');
  readonly loading = signal(false);
  readonly feedback = signal('');
  readonly token = signal(localStorage.getItem(this.storageKey) ?? '');

  constructor(private readonly http: HttpClient) {}

  isAuthenticated(): boolean {
    return !!this.token();
  }

  async login(payload: LoginRequest): Promise<void> {
    await this.authRequest('/api/auth/login', payload);
  }

  async register(payload: RegisterRequest): Promise<void> {
    await this.authRequest('/api/auth/register', payload);
  }

  logout(): void {
    this.token.set('');
    localStorage.removeItem(this.storageKey);
    this.feedback.set('Sessao encerrada.');
  }

  getAuthorizationHeader(): string | null {
    return this.token() ? `Bearer ${this.token()}` : null;
  }

  private async authRequest(path: string, payload: LoginRequest | RegisterRequest): Promise<void> {
    this.loading.set(true);
    try {
      const data = await firstValueFrom(
        this.http.post<AuthResponse>(`${this.apiBaseUrl()}${path}`, payload),
      );
      this.token.set(data.token);
      localStorage.setItem(this.storageKey, data.token);
      this.feedback.set(`Autenticado como ${data.email}.`);
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Erro inesperado.';
      this.feedback.set(message);
    } finally {
      this.loading.set(false);
    }
  }
}
