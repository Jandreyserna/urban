import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { API } from '../api.config';
import { Paged, Role, User, UserStatus } from '../models';
import { toParams } from './params';

export interface CreateUserInput {
  name: string;
  email: string;
  password: string;
  roles: Role[];
}

/** Gestión de usuarios (solo SUPER_ADMIN) en identity-service. */
@Injectable({ providedIn: 'root' })
export class UsersApi {
  private readonly http = inject(HttpClient);
  private readonly base = `${API.identity}/users`;

  list(filters: { q?: string; role?: Role; page?: number } = {}): Observable<Paged<User>> {
    return this.http.get<Paged<User>>(this.base, { params: toParams({ ...filters, limit: 50 }) });
  }

  create(input: CreateUserInput): Observable<User> {
    return this.http.post<User>(this.base, input);
  }

  updateRoles(id: string, roles: Role[]): Observable<User> {
    return this.http.patch<User>(`${this.base}/${id}/roles`, { roles });
  }

  changeStatus(id: string, status: UserStatus): Observable<User> {
    return this.http.patch<User>(`${this.base}/${id}/status`, { status });
  }
}
