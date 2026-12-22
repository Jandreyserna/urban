import { DatePipe } from '@angular/common';
import { Component, computed, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { EVENT_CATEGORIES, PLACE_CATEGORIES } from '../core/catalogs';
import { ParcheEvent, Place } from '../core/models';
import { StarRating } from './star-rating';

@Component({
  selector: 'app-place-card',
  imports: [RouterLink, StarRating],
  template: `
    @let p = place();
    <a class="card card-hover" [routerLink]="['/parche/sitios', p.id]">
      <div class="cover" [style.background]="'linear-gradient(135deg,' + cat().color + ', #f7c600)'">
        @if (p.coverUrl) {
          <img [src]="p.coverUrl" [alt]="p.name" loading="lazy" />
        } @else {
          <span class="cover-emoji">{{ cat().emoji }}</span>
        }
        <span class="badge cover-badge badge-yellow">{{ cat().emoji }} {{ cat().label }}</span>
      </div>
      <div class="card-body">
        <h3>{{ p.name }}</h3>
        <p class="muted small">{{ p.municipality ?? 'Pereira' }}{{ p.address ? ' · ' + p.address : '' }}</p>
        <div class="row small">
          <app-stars [value]="p.stats.ratingAvg" />
          <span class="muted">{{ p.stats.ratingAvg || '–' }} · {{ p.stats.postsCount }} instantáneas</span>
        </div>
      </div>
    </a>
  `,
  styles: `h3 { font-size: 1.2rem; margin-bottom: .2rem; } p { margin-bottom: .6rem; }`,
})
export class PlaceCard {
  readonly place = input.required<Place>();
  protected readonly cat = computed(() => PLACE_CATEGORIES[this.place().category]);
}

@Component({
  selector: 'app-event-card',
  imports: [RouterLink, DatePipe],
  template: `
    @let e = event();
    <a class="card card-hover event-card" [routerLink]="['/parche/eventos', e.id]">
      <div class="cover" [style.background]="'linear-gradient(135deg, #f7c600,' + cat().color + ')'">
        @if (e.coverUrl) {
          <img [src]="e.coverUrl" [alt]="e.title" loading="lazy" />
        } @else {
          <span class="cover-emoji">{{ cat().emoji }}</span>
        }
        <div class="date-badge">
          <strong>{{ e.startsAt | date: 'd' }}</strong>
          <span>{{ e.startsAt | date: 'MMM' }}</span>
        </div>
        @if (e.official) {
          <span class="badge cover-badge" style="left:auto;right:.75rem;background:#e3262e;color:#fff">Oficial</span>
        }
      </div>
      <div class="card-body">
        <span class="badge">{{ cat().emoji }} {{ cat().label }}</span>
        <h3>{{ e.title }}</h3>
        <p class="muted small">🕒 {{ e.startsAt | date: "EEEE d 'de' MMMM, h:mm a" }}</p>
        @if (e.address) {
          <p class="muted small">📍 {{ e.address }}</p>
        }
      </div>
    </a>
  `,
  styles: `
    h3 { font-size: 1.2rem; margin: .5rem 0 .3rem; }
    p { margin: 0 0 .2rem; text-transform: none; }
    p:first-letter { text-transform: uppercase; }
    .date-badge { position: absolute; left: .75rem; bottom: .75rem; background: #fff; border-radius: 12px; padding: .35rem .6rem;
      display: grid; justify-items: center; line-height: 1; box-shadow: var(--shadow-sm); }
    .date-badge strong { font: 700 1.4rem var(--font-parche); color: var(--p-red); }
    .date-badge span { font-size: .7rem; text-transform: uppercase; font-weight: 700; color: var(--muted); }
  `,
})
export class EventCard {
  readonly event = input.required<ParcheEvent>();
  protected readonly cat = computed(() => EVENT_CATEGORIES[this.event().category]);
}
