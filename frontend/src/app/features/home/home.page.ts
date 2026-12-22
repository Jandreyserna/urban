import { Component, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { News, ParcheEvent } from '../../core/models';
import { NewsApi } from '../../core/services/news.api';
import { ParcheApi } from '../../core/services/parche.api';
import { PlatformHeader } from '../../layout/platform-header';
import { NewsCard } from '../../shared/news-card';
import { EventCard } from '../../shared/parche-cards';

@Component({
  selector: 'app-home-page',
  imports: [RouterLink, PlatformHeader, NewsCard, EventCard],
  template: `
    <app-platform-header />

    <main>
      <section class="container hero-split">
        <a class="hero-card urbano" routerLink="/urbano">
          <img class="hero-logo" src="brand/logo-urbano.jpg" alt="El Urbano" />
          <div>
            <span class="kicker">Medio de comunicación</span>
            <h1><b>EL</b>URBANO</h1>
            <p>Lo que pasa en la red y mucho más. Noticias actuales, jocosas y de la gente, filtradas por día y por tema.</p>
            <span class="btn btn-light">Ver noticias →</span>
          </div>
        </a>

        <a class="hero-card parche" routerLink="/parche">
          <img class="hero-logo" src="brand/logo-parche.jpg" alt="Parche Pereirano" />
          <div>
            <span class="kicker">Entretenimiento y turismo</span>
            <h1><span>Parche</span> Pereirano</h1>
            <p>Sitios para conocer, eventos en el mapa y un muro donde la gente comparte sus instantáneas y calificaciones.</p>
            <span class="btn btn-primary" style="background:#e3262e">Explorar el parche →</span>
          </div>
        </a>
      </section>

      <section class="container section theme-urbano-text">
        <div class="section-head">
          <h2 class="section-title" style="font-family:var(--font-urbano);text-transform:uppercase">Lo último en El Urbano</h2>
          <a class="btn btn-ghost btn-sm" routerLink="/urbano">Ver todas</a>
        </div>
        <div class="grid-cards three">
          @for (n of news(); track n.id) {
            <app-news-card [news]="n" />
          } @empty {
            @for (s of [1, 2, 3]; track s) {
              <div class="skeleton"></div>
            }
          }
        </div>
      </section>

      <section class="container section">
        <div class="section-head">
          <h2 class="section-title" style="font-family:var(--font-parche)">Próximos parches</h2>
          <a class="btn btn-ghost btn-sm" routerLink="/parche/eventos">Ver eventos</a>
        </div>
        <div class="grid-cards three theme-parche" style="background:none">
          @for (e of events(); track e.id) {
            <app-event-card [event]="e" />
          } @empty {
            @for (s of [1, 2, 3]; track s) {
              <div class="skeleton"></div>
            }
          }
        </div>
      </section>
    </main>

    <footer class="site-footer footer-urbano">
      <div class="container cols">
        <span>© {{ year }} El Urbano · Parche Pereirano</span>
        <span>Hecho en Pereira con ❤ y mucho tinto ☕</span>
      </div>
    </footer>
  `,
  styles: `
    .hero-split { display: grid; grid-template-columns: repeat(2, 1fr); gap: 1.5rem; margin-top: 2rem; }
    @media (max-width: 860px) { .hero-split { grid-template-columns: 1fr; } }
    .hero-card { position: relative; display: grid; gap: 1.5rem; align-content: end; min-height: 440px; padding: 2.25rem;
      border-radius: var(--radius-lg); overflow: hidden; box-shadow: var(--shadow); transition: transform .25s ease, box-shadow .25s; }
    .hero-card:hover { transform: translateY(-6px); box-shadow: var(--shadow-lg); }
    .hero-logo { position: absolute; top: 1.75rem; right: 1.75rem; width: 120px; height: 120px; object-fit: cover;
      border-radius: 28px; box-shadow: var(--shadow-lg); transform: rotate(6deg); }
    .kicker { display: inline-block; font-size: .78rem; font-weight: 700; letter-spacing: .12em; text-transform: uppercase; opacity: .8; margin-bottom: .5rem; }
    .hero-card p { max-width: 440px; font-size: 1.05rem; opacity: .9; }

    .urbano { color: #fff;
      background:
        radial-gradient(circle at 15% 20%, rgb(255 255 255 / 12%) 0 6px, transparent 7px),
        radial-gradient(circle at 70% 60%, rgb(255 255 255 / 10%) 0 10px, transparent 11px),
        radial-gradient(circle at 40% 85%, rgb(215 50 63 / 45%) 0 60px, transparent 120px),
        radial-gradient(circle at 85% 10%, rgb(91 75 160 / 90%) 0 120px, transparent 260px),
        linear-gradient(160deg, #2a2340, #1e1b24 60%); }
    .urbano h1 { font: 400 clamp(3rem, 7vw, 5rem)/0.9 var(--font-display); color: #fff; letter-spacing: .01em; }
    .urbano h1 b { color: var(--u-red); font-weight: 400; }

    .parche { color: var(--p-ink);
      background:
        radial-gradient(circle at 90% 90%, rgb(227 38 46 / 18%) 0 80px, transparent 160px),
        radial-gradient(circle at 10% 10%, rgb(247 198 0 / 55%) 0 120px, transparent 240px),
        linear-gradient(160deg, #fff8dc, #fffdf6); border: 1px solid #f3e7b5; }
    .parche .hero-logo { border-radius: 50%; background: #fff; }
    .parche h1 { font: 700 clamp(2.6rem, 6vw, 4rem)/1 var(--font-parche); color: #e0b000; }
    .parche h1 span { font: 400 .8em var(--font-script); color: var(--p-red); display: block; }
  `,
})
export class HomePage {
  private readonly newsApi = inject(NewsApi);
  private readonly parcheApi = inject(ParcheApi);

  protected readonly news = signal<News[]>([]);
  protected readonly events = signal<ParcheEvent[]>([]);
  protected readonly year = new Date().getFullYear();

  constructor() {
    this.newsApi.list({ limit: 3 }).subscribe((r) => this.news.set(r.items));
    this.parcheApi.events({ when: 'upcoming', limit: 3 }).subscribe((r) => this.events.set(r.items));
  }
}
