import { Component, inject } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { AuthService } from '../core/auth/auth.service';
import { UserMenu } from '../shared/user-menu';

/** Marco visual de El Urbano: encabezado oscuro con los colores de la taza. */
@Component({
  selector: 'app-urbano-layout',
  imports: [RouterOutlet, RouterLink, RouterLinkActive, UserMenu],
  host: { class: 'theme-urbano', style: 'display:block' },
  template: `
    <header class="site-header header-urbano">
      <div class="container bar">
        <a class="brand" routerLink="/urbano">
          <img src="brand/logo-urbano.jpg" alt="Logo El Urbano" />
          <span class="wordmark"><b>EL</b>URBANO</span>
        </a>
        <nav class="main-nav">
          <a routerLink="/urbano" routerLinkActive="active" [routerLinkActiveOptions]="{ exact: true }">Noticias</a>
          <a routerLink="/urbano" [queryParams]="{ fecha: 'hoy' }">Hoy</a>
          @if (auth.isEditorUrbano()) {
            <a routerLink="/urbano/editor" routerLinkActive="active">Panel editorial</a>
          }
        </nav>
        <a class="brand-switch hide-sm" routerLink="/parche" style="color:#f7c600">❤ Parche Pereirano</a>
        <app-user-menu [dark]="true" />
      </div>
    </header>

    <router-outlet />

    <footer class="site-footer footer-urbano">
      <div class="container cols">
        <div>
          <div style="font: 400 1.6rem var(--font-display); color:#fff"><b style="color:var(--u-red);font-weight:400">EL</b>URBANO</div>
          <div>Lo que pasa en la red y mucho más · Noticias de la gente, para la gente.</div>
        </div>
        <div class="row">
          <a routerLink="/">Inicio de la plataforma</a>
          <a routerLink="/parche">Parche Pereirano</a>
        </div>
      </div>
    </footer>
  `,
})
export class UrbanoLayout {
  protected readonly auth = inject(AuthService);
}
