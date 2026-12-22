import { Component, inject } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { AuthService } from '../core/auth/auth.service';
import { UserMenu } from '../shared/user-menu';

/** Marco visual de Parche Pereirano: cálido, amarillo y rojo corazón. */
@Component({
  selector: 'app-parche-layout',
  imports: [RouterOutlet, RouterLink, RouterLinkActive, UserMenu],
  host: { class: 'theme-parche', style: 'display:block' },
  template: `
    <header class="site-header header-parche">
      <div class="container bar">
        <a class="brand" routerLink="/parche">
          <img src="brand/logo-parche.jpg" alt="Logo Parche Pereirano" />
          <span class="wordmark hide-sm"><span>Parche</span><span>Pereirano</span></span>
        </a>
        <nav class="main-nav">
          <a routerLink="/parche" routerLinkActive="active" [routerLinkActiveOptions]="{ exact: true }">Inicio</a>
          <a routerLink="/parche/sitios" routerLinkActive="active">Sitios</a>
          <a routerLink="/parche/eventos" routerLinkActive="active">Eventos</a>
          @if (auth.isLoggedIn()) {
            <a routerLink="/parche/perfil" routerLinkActive="active">Mi perfil</a>
          }
        </nav>
        <a class="brand-switch hide-sm" routerLink="/urbano" style="color:var(--u-purple)">📰 El Urbano</a>
        <app-user-menu />
      </div>
    </header>

    <router-outlet />

    <footer class="site-footer footer-parche">
      <div class="container cols">
        <div>
          <div style="font: 400 1.4rem var(--font-script); color: var(--p-yellow)">Parche Pereirano</div>
          <div>Descubre, vive y comparte lo mejor de Pereira y el Eje Cafetero.</div>
        </div>
        <div class="row">
          <a routerLink="/">Inicio de la plataforma</a>
          <a routerLink="/urbano">El Urbano</a>
        </div>
      </div>
    </footer>
  `,
})
export class ParcheLayout {
  protected readonly auth = inject(AuthService);
}
