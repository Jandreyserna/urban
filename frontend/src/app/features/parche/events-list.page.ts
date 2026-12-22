import { Component, effect, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { EVENT_CATEGORIES } from '../../core/catalogs';
import { EventCategory, ParcheEvent } from '../../core/models';
import { ParcheApi } from '../../core/services/parche.api';
import { EventCard } from '../../shared/parche-cards';

type When = 'upcoming' | 'past';

@Component({
  selector: 'app-events-list-page',
  imports: [RouterLink, EventCard],
  template: `
    <main class="page container">
      <div class="section-head">
        <div>
          <h1 class="section-title">Eventos</h1>
          <p class="muted" style="margin:0">Planes organizados por Parche Pereirano y por la comunidad.</p>
        </div>
        <a class="btn btn-primary" routerLink="/parche/eventos/nuevo">＋ Crear evento</a>
      </div>

      <div class="row" style="margin-bottom:1.5rem;align-items:flex-start">
        <div class="chips">
          <button class="chip" [class.active]="when() === 'upcoming'" (click)="when.set('upcoming')">🔜 Próximos</button>
          <button class="chip" [class.active]="when() === 'past'" (click)="when.set('past')">🕰️ Pasados</button>
        </div>
        <span class="spacer"></span>
        <div class="chips">
          <button class="chip" [class.active]="!category()" (click)="category.set(undefined)">Todas</button>
          @for (c of categories; track c[0]) {
            <button class="chip" [class.active]="category() === c[0]" (click)="category.set(c[0])">{{ c[1].emoji }} {{ c[1].label }}</button>
          }
        </div>
      </div>

      <div class="grid-cards">
        @for (e of events(); track e.id) {
          <app-event-card [event]="e" />
        } @empty {
          <div class="empty-state" style="grid-column:1/-1">
            <div class="empty-icon">📅</div>
            {{ loading() ? 'Cargando eventos…' : 'No hay eventos con ese filtro.' }}
          </div>
        }
      </div>
    </main>
  `,
})
export class EventsListPage {
  private readonly api = inject(ParcheApi);

  protected readonly categories = Object.entries(EVENT_CATEGORIES) as [EventCategory, (typeof EVENT_CATEGORIES)[EventCategory]][];
  protected readonly when = signal<When>('upcoming');
  protected readonly category = signal<EventCategory | undefined>(undefined);
  protected readonly events = signal<ParcheEvent[]>([]);
  protected readonly loading = signal(true);

  constructor() {
    effect(() => {
      const when = this.when();
      const category = this.category();
      this.loading.set(true);
      this.api.events({ when, category, limit: 50 }).subscribe((r) => {
        this.events.set(r.items);
        this.loading.set(false);
      });
    });
  }
}
