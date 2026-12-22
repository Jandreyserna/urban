import { Component, computed, effect, inject, input, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { PLACE_CATEGORIES } from '../../core/catalogs';
import { Place } from '../../core/models';
import { ParcheApi } from '../../core/services/parche.api';
import { MapMarker, MapView } from '../../shared/map-view';
import { StarRating } from '../../shared/star-rating';
import { Wall } from './wall';

@Component({
  selector: 'app-place-detail-page',
  imports: [RouterLink, MapView, StarRating, Wall],
  template: `
    <main class="page container">
      @if (place(); as p) {
        <a class="small muted" routerLink="/parche/sitios">← Todos los sitios</a>
        <div class="detail-hero cover" [style.background]="'linear-gradient(135deg,' + cat().color + ', #f7c600)'">
          @if (p.coverUrl) {
            <img [src]="p.coverUrl" [alt]="p.name" />
          } @else {
            <span class="cover-emoji" style="font-size:6rem">{{ cat().emoji }}</span>
          }
          <div class="overlay">
            <span class="badge badge-yellow">{{ cat().emoji }} {{ cat().label }}</span>
            <h1>{{ p.name }}</h1>
            <div class="row">
              <app-stars [value]="p.stats.ratingAvg" />
              <strong>{{ p.stats.ratingAvg || 'Sin calificar' }}</strong>
              <span>· {{ p.stats.ratingCount }} calificaciones</span>
            </div>
          </div>
        </div>

        <div class="layout">
          <div>
            <section class="panel">
              <h2 style="font-size:1.4rem">Sobre este sitio</h2>
              <p>{{ p.description || 'Pronto tendremos una descripción de este sitio.' }}</p>
              <p class="muted small" style="margin:0">📍 {{ p.address ?? '' }} {{ p.municipality ?? 'Pereira' }}</p>
            </section>
            <app-wall target="places" [targetId]="p.id" (changed)="reload()" style="display:block;margin-top:2rem" />
          </div>
          <aside>
            <app-map-view [markers]="marker()" [zoom]="14" height="320px" />
            <a class="btn btn-ghost btn-block" style="margin-top:.75rem" target="_blank" rel="noopener"
              [href]="'https://www.google.com/maps/dir/?api=1&destination=' + p.location.lat + ',' + p.location.lng">
              🧭 Cómo llegar
            </a>
          </aside>
        </div>
      } @else {
        <div class="skeleton" style="min-height:380px"></div>
      }
    </main>
  `,
  styles: `
    .detail-hero { margin: 1rem 0 2rem; border-radius: var(--radius-lg); aspect-ratio: 21/8; min-height: 260px; }
    .overlay { position: absolute; inset: auto 0 0 0; padding: 2rem; color: #fff;
      background: linear-gradient(transparent, rgb(0 0 0 / 65%)); }
    .overlay h1 { color: #fff; font-size: clamp(2rem, 5vw, 3.2rem); margin: .5rem 0; }
    .layout { display: grid; grid-template-columns: minmax(0, 2fr) minmax(280px, 1fr); gap: 2rem; align-items: start; }
    aside { position: sticky; top: 90px; }
    @media (max-width: 900px) { .layout { grid-template-columns: 1fr; } aside { position: static; } }
  `,
})
export class PlaceDetailPage {
  private readonly api = inject(ParcheApi);
  readonly id = input.required<string>();

  protected readonly place = signal<Place | null>(null);
  protected readonly cat = computed(() => PLACE_CATEGORIES[this.place()?.category ?? 'CULTURA']);
  protected readonly marker = computed<MapMarker[]>(() => {
    const p = this.place();
    return p
      ? [{ id: p.id, lat: p.location.lat, lng: p.location.lng, title: p.name, kind: 'place', emoji: this.cat().emoji }]
      : [];
  });

  constructor() {
    effect(() => {
      this.id();
      this.reload();
    });
  }

  protected reload(): void {
    this.api.place(this.id()).subscribe((p) => this.place.set(p));
  }
}
