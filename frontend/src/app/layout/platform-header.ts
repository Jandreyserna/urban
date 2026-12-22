import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { UserMenu } from '../shared/user-menu';

/** Encabezado neutro de la plataforma (inicio, login, administración). */
@Component({
  selector: 'app-platform-header',
  imports: [RouterLink, UserMenu],
  template: `
    <header class="site-header header-platform">
      <div class="container bar">
        <a class="brand" routerLink="/">
          <img src="brand/logo-urbano.jpg" alt="" />
          <img src="brand/logo-parche.jpg" alt="" style="margin-left:-18px;border-radius:50%;border:2px solid #fff" />
          <span class="wordmark hide-sm">El Urbano <span class="muted">×</span> Parche Pereirano</span>
        </a>
        <nav class="main-nav">
          <a routerLink="/urbano">📰 Noticias</a>
          <a routerLink="/parche">❤ Parche</a>
        </nav>
        <app-user-menu />
      </div>
    </header>
  `,
})
export class PlatformHeader {}
