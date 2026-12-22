import { HttpClient } from '@angular/common/http';
import { Injectable, computed, inject, signal } from '@angular/core';
import { Observable, tap } from 'rxjs';
import { API } from '../api.config';
import { Role, Session, User } from '../models';

const STORAGE_KEY = 'urbano.session';

/**
 * Estado de sesión con signals. El JWT lo emite identity-service y se guarda en localStorage.
 */
@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly http = inject(HttpClient);

  readonly session = signal<Session | null>(this.restore());
  readonly user = computed<User | null>(() => this.session()?.user ?? null);
  readonly token = computed(() => this.session()?.token ?? null);
  readonly isLoggedIn = computed(() => this.session() !== null);

  readonly isSuperAdmin = computed(() => this.hasRole('SUPER_ADMIN'));
  readonly isEditorUrbano = computed(() => this.hasRole('EDITOR_URBANO'));
  readonly isEditorParche = computed(() => this.hasRole('EDITOR_PARCHE'));

  /** SUPER_ADMIN cuenta como cualquier rol (igual que en el backend). */
  hasRole(...roles: Role[]): boolean {
    const user = this.user();
    if (!user) return false;
    return user.roles.includes('SUPER_ADMIN') || roles.some((r) => user.roles.includes(r));
  }

  login(email: string, password: string): Observable<Session> {
    return this.http
      .post<Session>(`${API.identity}/auth/login`, { email, password })
      .pipe(tap((session) => this.store(session)));
  }

  register(name: string, email: string, password: string): Observable<Session> {
    return this.http
      .post<Session>(`${API.identity}/auth/register`, { name, email, password })
      .pipe(tap((session) => this.store(session)));
  }

  logout(): void {
    localStorage.removeItem(STORAGE_KEY);
    this.session.set(null);
  }

  private store(session: Session): void {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(session));
    this.session.set(session);
  }

  private restore(): Session | null {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return null;
      const session = JSON.parse(raw) as Session;
      if (new Date(session.expiresAt).getTime() <= Date.now()) {
        localStorage.removeItem(STORAGE_KEY);
        return null;
      }
      return session;
    } catch {
      return null;
    }
  }
}
