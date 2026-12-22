import { Component, ElementRef, HostListener, inject, input, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { ROLE_LABELS } from '../core/catalogs';
import { AuthService } from '../core/auth/auth.service';
import { ToastService } from '../core/notifications/toast.service';
import { Avatar } from './avatar';

/** Menú de sesión: ingresar/registrarse o accesos según roles. */
@Component({
  selector: 'app-user-menu',
  imports: [RouterLink, Avatar],
  template: `
    @if (auth.user(); as user) {
      <div class="user-menu">
        <button type="button" class="trigger" (click)="open.set(!open())" [attr.aria-expanded]="open()">
          <app-avatar [name]="user.name" [size]="36" />
          <span class="hide-sm">{{ user.name.split(' ')[0] }}</span>
          <span aria-hidden="true">▾</span>
        </button>
        @if (open()) {
          <div class="dropdown" (click)="open.set(false)">
            <div class="who">
              <strong>{{ user.name }}</strong>
              <div class="small muted">{{ user.email }}</div>
              <div class="chips" style="margin-top:.4rem">
                @for (role of user.roles; track role) {
                  <span class="badge badge-muted">{{ labels[role] }}</span>
                }
              </div>
            </div>
            <a routerLink="/parche/perfil">❤️ Mi perfil en Parche</a>
            <a routerLink="/parche/eventos/nuevo">📍 Crear un evento</a>
            @if (auth.isEditorUrbano()) {
              <a routerLink="/urbano/editor">📰 Panel editorial El Urbano</a>
            }
            @if (auth.isEditorParche()) {
              <a routerLink="/parche/contenido/nuevo">🎬 Publicar entretenimiento</a>
              <a routerLink="/parche/sitios/nuevo">🗺️ Crear sitio turístico</a>
            }
            @if (auth.isSuperAdmin()) {
              <a routerLink="/admin/usuarios">🛡️ Gestión de usuarios</a>
            }
            <button type="button" (click)="logout()">🚪 Cerrar sesión</button>
          </div>
        }
      </div>
    } @else {
      <div class="row" style="gap:.5rem">
        <a class="btn btn-sm btn-ghost hide-sm" [style.color]="dark() ? '#fff' : null" routerLink="/registro">Crear cuenta</a>
        <a class="btn btn-sm btn-primary" routerLink="/login" [queryParams]="{ redirect: router.url }">Ingresar</a>
      </div>
    }
  `,
})
export class UserMenu {
  protected readonly auth = inject(AuthService);
  protected readonly router = inject(Router);
  private readonly toast = inject(ToastService);
  private readonly el = inject(ElementRef<HTMLElement>);
  protected readonly open = signal(false);
  protected readonly labels = ROLE_LABELS;
  /** El header de El Urbano es oscuro. */
  readonly dark = input(false);

  @HostListener('document:click', ['$event'])
  protected onDocumentClick(event: MouseEvent): void {
    if (!this.el.nativeElement.contains(event.target as Node)) this.open.set(false);
  }

  protected logout(): void {
    this.auth.logout();
    this.toast.success('Sesión cerrada. ¡Vuelve pronto!');
    this.router.navigateByUrl('/');
  }
}
