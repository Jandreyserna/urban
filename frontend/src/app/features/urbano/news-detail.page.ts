import { DatePipe } from '@angular/common';
import { Component, computed, effect, inject, input, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { News } from '../../core/models';
import { ToastService } from '../../core/notifications/toast.service';
import { NewsApi } from '../../core/services/news.api';
import { NewsCard } from '../../shared/news-card';

@Component({
  selector: 'app-news-detail-page',
  imports: [DatePipe, RouterLink, NewsCard],
  template: `
    <main class="page">
      @if (news(); as n) {
        <article class="container article">
          <a class="small muted" routerLink="/urbano">← Volver a noticias</a>
          <header>
            <a class="badge" [style.background]="n.category.color" style="color:#fff" routerLink="/urbano" [queryParams]="{ categoria: n.category.slug }">
              {{ n.category.emoji }} {{ n.category.name }}
            </a>
            <h1>{{ n.title }}</h1>
            <p class="lead">{{ n.summary }}</p>
            <div class="row small muted">
              <strong style="color:var(--ink)">{{ n.author.name }}</strong>
              <span>·</span>
              <span>{{ n.publishedAt | date: "d 'de' MMMM 'de' y, h:mm a" }}</span>
              <span>·</span>
              <span>👀 {{ n.views }} lecturas</span>
            </div>
          </header>

          <div class="cover hero-cover" [style.background]="'linear-gradient(135deg,' + n.category.color + ', #1e1b24)'">
            @if (n.coverImageUrl) {
              <img [src]="n.coverImageUrl" [alt]="n.title" />
            } @else {
              <span class="cover-emoji" style="font-size:5rem">{{ n.category.emoji }}</span>
            }
          </div>

          <div class="body">
            @for (p of paragraphs(); track $index) {
              <p>{{ p }}</p>
            }
          </div>

          <div class="share panel">
            <strong>¿Te gustó? Compártela</strong>
            <span class="spacer"></span>
            <a class="btn btn-sm btn-ghost" [href]="whatsapp()" target="_blank" rel="noopener">WhatsApp</a>
            <button class="btn btn-sm btn-primary" (click)="copyLink()">Copiar enlace</button>
          </div>
        </article>

        @if (related().length) {
          <section class="container section">
            <h2 class="section-title">Más de {{ n.category.name }}</h2>
            <div class="grid-cards">
              @for (r of related(); track r.id) {
                <app-news-card [news]="r" />
              }
            </div>
          </section>
        }
      } @else if (notFound()) {
        <div class="container empty-state">
          <div class="empty-icon">🔎</div>
          <p>Esta noticia no existe o ya no está publicada.</p>
          <a class="btn btn-primary" routerLink="/urbano">Ver noticias</a>
        </div>
      } @else {
        <div class="container"><div class="skeleton" style="min-height:420px"></div></div>
      }
    </main>
  `,
  styles: `
    .article { max-width: 820px; }
    header { margin: 1rem 0 1.5rem; }
    h1 { font-family: var(--font-urbano); font-size: clamp(2rem, 5vw, 3.2rem); margin: .75rem 0; }
    .lead { font-size: 1.2rem; color: var(--muted); }
    .hero-cover { border-radius: var(--radius-lg); aspect-ratio: 16/9; margin-bottom: 2rem; }
    .body p { font-size: 1.12rem; line-height: 1.8; }
    .body p:first-child::first-letter { font: 400 3.6rem/0.8 var(--font-display); float: left; margin: .35rem .5rem 0 0; color: var(--u-red); }
    .share { display: flex; align-items: center; gap: .75rem; flex-wrap: wrap; margin-top: 2rem; }
  `,
})
export class NewsDetailPage {
  private readonly api = inject(NewsApi);
  private readonly toast = inject(ToastService);

  readonly slug = input.required<string>();
  protected readonly news = signal<News | null>(null);
  protected readonly related = signal<News[]>([]);
  protected readonly notFound = signal(false);

  protected readonly paragraphs = computed(() => (this.news()?.body ?? '').split(/\n{2,}/).filter(Boolean));
  protected readonly whatsapp = computed(
    () => `https://wa.me/?text=${encodeURIComponent(`${this.news()?.title ?? ''} ${location.href}`)}`,
  );

  constructor() {
    effect(() => {
      const slug = this.slug();
      this.news.set(null);
      this.notFound.set(false);
      this.api.bySlug(slug).subscribe({
        next: (n) => {
          this.news.set(n);
          this.api.list({ category: n.category.slug, limit: 4 }).subscribe((r) =>
            this.related.set(r.items.filter((x) => x.id !== n.id).slice(0, 3)),
          );
        },
        error: () => this.notFound.set(true),
      });
    });
  }

  protected copyLink(): void {
    navigator.clipboard?.writeText(location.href).then(() => this.toast.success('Enlace copiado'));
  }
}
