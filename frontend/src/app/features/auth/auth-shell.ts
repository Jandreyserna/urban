import { Component, input } from '@angular/core';
import { PlatformHeader } from '../../layout/platform-header';

/** Contenedor visual compartido por login y registro. */
@Component({
  selector: 'app-auth-shell',
  imports: [PlatformHeader],
  template: `
    <app-platform-header />
    <main class="auth-wrap">
      <section class="auth-card panel">
        <div class="logos">
          <img src="brand/logo-urbano.jpg" alt="El Urbano" />
          <img src="brand/logo-parche.jpg" alt="Parche Pereirano" />
        </div>
        <h1>{{ heading() }}</h1>
        <p class="muted">{{ subheading() }}</p>
        <ng-content />
      </section>
    </main>
  `,
  styles: `
    .auth-wrap { min-height: calc(100vh - 72px); display: grid; place-items: center; padding: 2rem 1rem;
      background: radial-gradient(circle at 0% 0%, rgb(91 75 160 / 18%), transparent 40%),
                  radial-gradient(circle at 100% 100%, rgb(247 198 0 / 25%), transparent 40%); }
    .auth-card { width: min(440px, 100%); padding: 2.25rem; box-shadow: var(--shadow-lg); }
    .logos { display: flex; justify-content: center; margin-bottom: 1rem; }
    .logos img { width: 64px; height: 64px; object-fit: cover; border-radius: 18px; border: 3px solid #fff; box-shadow: var(--shadow); }
    .logos img + img { border-radius: 50%; margin-left: -14px; }
    h1 { text-align: center; font-family: var(--font-body); font-weight: 800; font-size: 1.6rem; }
    p { text-align: center; }
  `,
})
export class AuthShell {
  readonly heading = input.required<string>();
  readonly subheading = input('');
}
