import { Component, computed, effect, inject, input, signal, untracked } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { addDays, toIsoDate } from '../../core/dates';
import { Category, News, NewsFilters } from '../../core/models';
import { NewsApi } from '../../core/services/news.api';
import { NewsCard } from '../../shared/news-card';

type DateChip = { key: string; label: string };

/**
 * Portal de noticias. Los filtros viven en la URL (?categoria=&fecha=&q=), así un enlace
 * filtrado se puede compartir. withComponentInputBinding los entrega como inputs.
 */
@Component({
  selector: 'app-news-feed-page',
  imports: [NewsCard, RouterLink, FormsModule],
  template: `
    <main class="page container">
      @if (!hasFilters() && featured().length) {
        <section class="featured">
          <app-news-card class="main" [news]="featured()[0]" [large]="true" />
          <div class="side">
            @for (n of featured().slice(1, 3); track n.id) {
              <app-news-card [news]="n" />
            }
          </div>
        </section>
      }

      <section class="filters panel">
        <div class="row">
          <h2 class="section-title" style="margin:0">{{ heading() }}</h2>
          <span class="spacer"></span>
          <form class="search" (ngSubmit)="search(query)">
            <input class="input" name="q" [(ngModel)]="query" placeholder="Buscar noticias…" />
          </form>
        </div>

        <div class="chips" aria-label="Filtrar por fecha">
          <span class="filter-label">📅 Día</span>
          @for (chip of dateChips; track chip.key) {
            <button type="button" class="chip" [class.active]="(fecha() ?? '') === chip.key" (click)="setFilter({ fecha: chip.key || null })">
              {{ chip.label }}
            </button>
          }
          <label class="chip" [class.active]="isCustomDate()">
            <input type="date" [value]="isCustomDate() ? fecha() : ''" [max]="today" (change)="onDate($event)" />
          </label>
        </div>

        <div class="chips" aria-label="Filtrar por tipo">
          <span class="filter-label">🏷️ Tipo</span>
          <button type="button" class="chip" [class.active]="!categoria()" (click)="setFilter({ categoria: null })">Todas</button>
          @for (c of categories(); track c.id) {
            <button type="button" class="chip" [class.active]="categoria() === c.slug" (click)="setFilter({ categoria: c.slug })">
              {{ c.emoji }} {{ c.name }}
            </button>
          }
        </div>
      </section>

      <p class="muted small">{{ total() }} {{ total() === 1 ? 'noticia' : 'noticias' }}</p>

      <div class="grid-cards">
        @for (n of news(); track n.id) {
          <app-news-card [news]="n" />
        } @empty {
          @if (loading()) {
            @for (s of [1, 2, 3, 4, 5, 6]; track s) {
              <div class="skeleton"></div>
            }
          } @else {
            <div class="empty-state" style="grid-column:1/-1">
              <div class="empty-icon">🫗</div>
              <p>No hay noticias con estos filtros. ¡Se nos acabó el tinto!</p>
              <a class="btn btn-ghost" routerLink="/urbano">Quitar filtros</a>
            </div>
          }
        }
      </div>

      @if (news().length < total()) {
        <div style="text-align:center;margin-top:2rem">
          <button class="btn btn-primary" (click)="loadMore()" [disabled]="loading()">
            @if (loading()) {
              <span class="spinner"></span>
            }
            Cargar más noticias
          </button>
        </div>
      }
    </main>
  `,
  styles: `
    .featured { display: grid; grid-template-columns: 2fr 1fr; gap: 1.4rem; margin-bottom: 2rem; }
    .featured .side { display: grid; gap: 1.4rem; align-content: start; }
    @media (max-width: 900px) { .featured { grid-template-columns: 1fr; } }
    .filters { display: grid; gap: 1rem; margin-bottom: 1.5rem; }
    .filter-label { font-weight: 700; font-size: .85rem; align-self: center; margin-right: .25rem; min-width: 60px; }
    .search { width: min(320px, 100%); }
    .chip input[type=date] { border: none; background: transparent; font: inherit; color: inherit; padding: 0; }
  `,
})
export class NewsFeedPage {
  private readonly api = inject(NewsApi);
  private readonly router = inject(Router);

  // Query params
  readonly categoria = input<string>();
  readonly fecha = input<string>();
  readonly q = input<string>();

  protected readonly categories = signal<Category[]>([]);
  protected readonly featured = signal<News[]>([]);
  protected readonly news = signal<News[]>([]);
  protected readonly total = signal(0);
  protected readonly loading = signal(true);
  private page = 1;
  protected query = '';
  protected readonly today = toIsoDate(new Date());

  protected readonly dateChips: DateChip[] = [
    { key: '', label: 'Todas' },
    { key: 'hoy', label: 'Hoy' },
    { key: 'ayer', label: 'Ayer' },
    { key: 'semana', label: 'Últimos 7 días' },
  ];

  protected readonly hasFilters = computed(() => Boolean(this.categoria() || this.fecha() || this.q()));
  protected readonly isCustomDate = computed(() => /^\d{4}-\d{2}-\d{2}$/.test(this.fecha() ?? ''));

  protected readonly heading = computed(() => {
    const cat = this.categories().find((c) => c.slug === this.categoria());
    if (this.q()) return `Resultados para “${this.q()}”`;
    if (cat) return `${cat.emoji ?? ''} ${cat.name}`;
    return 'Últimas noticias';
  });

  /** Traduce el chip de fecha a filtros del API. */
  private readonly filters = computed<NewsFilters>(() => {
    const now = new Date();
    const f: NewsFilters = { category: this.categoria(), q: this.q() };
    switch (this.fecha()) {
      case 'hoy':
        f.date = toIsoDate(now);
        break;
      case 'ayer':
        f.date = toIsoDate(addDays(now, -1));
        break;
      case 'semana':
        f.from = toIsoDate(addDays(now, -6));
        f.to = toIsoDate(now);
        break;
      default:
        if (this.isCustomDate()) f.date = this.fecha();
    }
    return f;
  });

  constructor() {
    this.api.categories().subscribe((c) => this.categories.set(c));
    this.api.list({ featured: true, limit: 3 }).subscribe((r) => this.featured.set(r.items));

    // Cada vez que cambian los filtros de la URL se recarga desde la página 1.
    effect(() => {
      const filters = this.filters();
      this.query = this.q() ?? '';
      untracked(() => this.load(filters, 1));
    });
  }

  protected setFilter(params: Record<string, string | null>): void {
    this.router.navigate([], { queryParams: params, queryParamsHandling: 'merge' });
  }

  protected onDate(event: Event): void {
    const value = (event.target as HTMLInputElement).value;
    this.setFilter({ fecha: value || null });
  }

  protected search(term: string): void {
    this.setFilter({ q: term.trim() || null });
  }

  protected loadMore(): void {
    this.load(this.filters(), this.page + 1);
  }

  private load(filters: NewsFilters, page: number): void {
    this.loading.set(true);
    this.api.list({ ...filters, page, limit: 12 }).subscribe({
      next: (result) => {
        this.page = page;
        this.total.set(result.total);
        this.news.update((current) => (page === 1 ? result.items : [...current, ...result.items]));
        this.loading.set(false);
      },
      error: () => this.loading.set(false),
    });
  }
}
