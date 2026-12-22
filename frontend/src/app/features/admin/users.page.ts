import { DatePipe } from '@angular/common';
import { Component, effect, inject, signal } from '@angular/core';
import { FormBuilder, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { AuthService } from '../../core/auth/auth.service';
import { ROLE_LABELS } from '../../core/catalogs';
import { ApiError } from '../../core/http/api-error';
import { Role, User } from '../../core/models';
import { ToastService } from '../../core/notifications/toast.service';
import { UsersApi } from '../../core/services/users.api';
import { PlatformHeader } from '../../layout/platform-header';
import { Avatar } from '../../shared/avatar';

const ALL_ROLES: Role[] = ['SUPER_ADMIN', 'EDITOR_URBANO', 'EDITOR_PARCHE', 'USER'];

/** Gestión de usuarios y roles (solo SUPER_ADMIN): crear editores, asignar roles, activar/desactivar. */
@Component({
  selector: 'app-users-page',
  imports: [DatePipe, FormsModule, ReactiveFormsModule, PlatformHeader, Avatar],
  template: `
    <app-platform-header />
    <main class="page container">
      <div class="section-head">
        <div>
          <h1 class="section-title">Gestión de usuarios</h1>
          <p class="muted" style="margin:0">Crea editores para El Urbano y Parche Pereirano, y administra sus roles.</p>
        </div>
        <button class="btn btn-primary" (click)="showForm.set(!showForm())">{{ showForm() ? 'Cerrar' : '＋ Nuevo editor' }}</button>
      </div>

      @if (showForm()) {
        <form class="panel" style="margin-bottom:1.5rem" [formGroup]="form" (ngSubmit)="create()">
          <div class="form-grid">
            <div class="field">
              <label for="name">Nombre</label>
              <input id="name" class="input" formControlName="name" />
            </div>
            <div class="field">
              <label for="email">Correo</label>
              <input id="email" class="input" type="email" formControlName="email" />
              @if (errors()['email']; as e) {
                <span class="error">{{ e }}</span>
              }
            </div>
            <div class="field">
              <label for="password">Contraseña temporal</label>
              <input id="password" class="input" type="text" formControlName="password" />
              <span class="hint">Mínimo 8 caracteres. Compártela de forma segura.</span>
            </div>
            <div class="field">
              <span class="label">Roles</span>
              <div class="chips">
                @for (role of roles; track role) {
                  <button type="button" class="chip" [class.active]="newRoles().includes(role)" (click)="toggleNewRole(role)">{{ labels[role] }}</button>
                }
              </div>
            </div>
          </div>
          <div class="form-actions">
            <button class="btn btn-primary" type="submit" [disabled]="form.invalid || newRoles().length === 0">Crear usuario</button>
          </div>
        </form>
      }

      <div class="row" style="margin-bottom:1rem">
        <input class="input" style="max-width:320px" placeholder="Buscar por nombre o correo…" [(ngModel)]="query" (ngModelChange)="search.set($event)" />
        <div class="chips">
          <button class="chip" [class.active]="!roleFilter()" (click)="roleFilter.set(undefined)">Todos</button>
          @for (role of roles; track role) {
            <button class="chip" [class.active]="roleFilter() === role" (click)="roleFilter.set(role)">{{ labels[role] }}</button>
          }
        </div>
      </div>

      <div class="panel table-wrap">
        <table class="table">
          <thead>
            <tr>
              <th>Usuario</th>
              <th>Roles (clic para asignar / quitar)</th>
              <th>Estado</th>
              <th class="hide-sm">Registro</th>
            </tr>
          </thead>
          <tbody>
            @for (u of users(); track u.id) {
              <tr [style.opacity]="u.status === 'INACTIVE' ? 0.55 : 1">
                <td>
                  <div class="row" style="flex-wrap:nowrap">
                    <app-avatar [name]="u.name" [size]="36" />
                    <div>
                      <strong>{{ u.name }}</strong> @if (u.id === auth.user()?.id) { <span class="badge">Tú</span> }
                      <div class="small muted">{{ u.email }}</div>
                    </div>
                  </div>
                </td>
                <td>
                  <div class="chips">
                    @for (role of roles; track role) {
                      <button class="chip btn-sm" [class.active]="u.roles.includes(role)" (click)="toggleRole(u, role)">{{ labels[role] }}</button>
                    }
                  </div>
                </td>
                <td>
                  <button class="btn btn-sm" [class.btn-ghost]="u.status === 'ACTIVE'" [class.btn-danger]="u.status === 'INACTIVE'" (click)="toggleStatus(u)">
                    {{ u.status === 'ACTIVE' ? '🟢 Activo' : '⛔ Inactivo' }}
                  </button>
                </td>
                <td class="hide-sm small muted">{{ u.createdAt | date: 'd MMM y' }}</td>
              </tr>
            } @empty {
              <tr><td colspan="4"><div class="empty-state">No hay usuarios con ese filtro.</div></td></tr>
            }
          </tbody>
        </table>
      </div>
      <p class="small muted">{{ total() }} usuarios</p>
    </main>
  `,
})
export class UsersPage {
  private readonly api = inject(UsersApi);
  private readonly toast = inject(ToastService);
  protected readonly auth = inject(AuthService);

  protected readonly roles = ALL_ROLES;
  protected readonly labels = ROLE_LABELS;
  protected readonly users = signal<User[]>([]);
  protected readonly total = signal(0);
  protected readonly search = signal('');
  protected readonly roleFilter = signal<Role | undefined>(undefined);
  protected readonly showForm = signal(false);
  protected readonly newRoles = signal<Role[]>(['EDITOR_URBANO']);
  protected readonly errors = signal<Record<string, string>>({});
  protected query = '';

  protected readonly form = inject(FormBuilder).nonNullable.group({
    name: ['', [Validators.required, Validators.minLength(2)]],
    email: ['', [Validators.required, Validators.email]],
    password: ['', [Validators.required, Validators.minLength(8)]],
  });

  constructor() {
    effect((onCleanup) => {
      const q = this.search().trim();
      const role = this.roleFilter();
      const handle = setTimeout(() => this.load(q, role), 250);
      onCleanup(() => clearTimeout(handle));
    });
  }

  protected toggleNewRole(role: Role): void {
    this.newRoles.update((list) => (list.includes(role) ? list.filter((r) => r !== role) : [...list, role]));
  }

  protected create(): void {
    this.errors.set({});
    this.api.create({ ...this.form.getRawValue(), roles: this.newRoles() }).subscribe({
      next: (user) => {
        this.users.update((list) => [user, ...list]);
        this.total.update((t) => t + 1);
        this.form.reset();
        this.showForm.set(false);
        this.toast.success(`Usuario ${user.name} creado`);
      },
      error: (err: ApiError) => this.errors.set(err.fieldErrors()),
    });
  }

  protected toggleRole(user: User, role: Role): void {
    const roles = user.roles.includes(role) ? user.roles.filter((r) => r !== role) : [...user.roles, role];
    if (roles.length === 0) {
      this.toast.error('Un usuario debe tener al menos un rol');
      return;
    }
    this.api.updateRoles(user.id, roles).subscribe((updated) => this.replace(updated));
  }

  protected toggleStatus(user: User): void {
    const status = user.status === 'ACTIVE' ? 'INACTIVE' : 'ACTIVE';
    this.api.changeStatus(user.id, status).subscribe((updated) => {
      this.replace(updated);
      this.toast.success(status === 'ACTIVE' ? 'Usuario activado' : 'Usuario desactivado');
    });
  }

  private replace(updated: User): void {
    this.users.update((list) => list.map((u) => (u.id === updated.id ? updated : u)));
  }

  private load(q: string, role: Role | undefined): void {
    this.api.list({ q: q || undefined, role }).subscribe((r) => {
      this.users.set(r.items);
      this.total.set(r.total);
    });
  }
}
