import { Component, effect, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { AuthService } from '../../core/auth/auth.service';
import { PLACE_CATEGORIES } from '../../core/catalogs';
import { Place, PlaceCategory } from '../../core/models';
import { ParcheApi } from '../../core/services/parche.api';
import { PlaceCard } from '../../shared/parche-cards';

@Component({
  selector: 'app-places-list-page',
  imports: [RouterLink, FormsModule, PlaceCard],
  template: `
    <main class="page container">
      <div class="section-head">
        <div>
          <h1 class="section-title">Sitios turísticos</h1>
          <p class="muted" style="margin:0">Lugares para conocer en Pereira y sus alrededores, calificados por la comunidad.</p>
        </div>
        <div class="row">
          <input class="input" style="width:240px" placeholder="Buscar sitio…" [(ngModel)]="q" (ngModelChange)="search.set($event)" />
          @if (auth.isEditorParche()) {
            <a class="btn btn-primary" routerLink="/parche/sitios/nuevo">＋ Nuevo sitio</a>
          }
        </div>
      </div>

      <div class="chips" style="margin-bottom:1.5rem">
        <button class="chip" [class.active]="!category()" (click)="category.set(undefined)">Todos</button>
        @for (c of categories; track c[0]) {
          <button class="chip" [class.active]="category() === c[0]" (click)="category.set(c[0])">{{ c[1].emoji }} {{ c[1].label }}</button>
        }
      </div>

      <div class="grid-cards">
        @for (p of places(); track p.id) {
          <app-place-card [place]="p" />
        } @empty {
          <div class="empty-state" style="grid-column:1/-1">
            <div class="empty-icon">🗺️</div>
            {{ loading() ? 'Cargando sitios…' : 'No encontramos sitios con ese filtro.' }}
          </div>
        }
      </div>
    </main>
  `,
})
export class PlacesListPage {
  private readonly api = inject(ParcheApi);
  protected readonly auth = inject(AuthService);

  protected readonly categories = Object.entries(PLACE_CATEGORIES) as [PlaceCategory, (typeof PLACE_CATEGORIES)[PlaceCategory]][];
  protected readonly category = signal<PlaceCategory | undefined>(undefined);
  protected readonly search = signal('');
  protected readonly places = signal<Place[]>([]);
  protected readonly loading = signal(true);
  protected q = '';

  constructor() {
    effect((onCleanup) => {
      const category = this.category();
      const q = this.search().trim();
      const handle = setTimeout(() => {
        this.loading.set(true);
        this.api.places({ category, q: q || undefined, limit: 50 }).subscribe((r) => {
          this.places.set(r.items);
          this.loading.set(false);
        });
      }, 250);
      onCleanup(() => clearTimeout(handle));
    });
  }
}
