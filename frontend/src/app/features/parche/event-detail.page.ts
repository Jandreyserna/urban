import { DatePipe } from '@angular/common';
import { Component, computed, effect, inject, input, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../core/auth/auth.service';
import { EVENT_CATEGORIES } from '../../core/catalogs';
import { ParcheEvent } from '../../core/models';
import { ToastService } from '../../core/notifications/toast.service';
import { ParcheApi } from '../../core/services/parche.api';
import { Avatar } from '../../shared/avatar';
import { MapMarker, MapView } from '../../shared/map-view';
import { StarRating } from '../../shared/star-rating';
import { Wall } from './wall';

@Component({
  selector: 'app-event-detail-page',
  imports: [RouterLink, DatePipe, MapView, StarRating, Avatar, Wall],
  template: `
    <main class="page container">
      @if (event(); as e) {
        <a class="small muted" routerLink="/parche/eventos">← Todos los eventos</a>
        <div class="detail-hero cover" [style.background]="'linear-gradient(135deg, #f7c600,' + cat().color + ')'">
          @if (e.coverUrl) {
            <img [src]="e.coverUrl" [alt]="e.title" />
          } @else {
            <span class="cover-emoji" style="font-size:6rem">{{ cat().emoji }}</span>
          }
          <div class="overlay">
            <div class="row">
              <span class="badge badge-yellow">{{ cat().emoji }} {{ cat().label }}</span>
              @if (e.official) {
                <span class="badge" style="background:var(--p-red);color:#fff">Evento oficial</span>
              }
              @if (isPast()) {
                <span class="badge badge-muted">Ya pasó</span>
              }
            </div>
            <h1>{{ e.title }}</h1>
            <div class="row">
              <app-stars [value]="e.stats.ratingAvg" />
              <span>{{ e.stats.ratingCount }} calificaciones · {{ e.stats.postsCount }} instantáneas</span>
            </div>
          </div>
        </div>

        <div class="layout">
          <div>
            <section class="panel">
              <div class="when">
                <div>
                  <span class="label">Empieza</span>
                  <strong>{{ e.startsAt | date: "EEEE d 'de' MMMM, h:mm a" }}</strong>
                </div>
                <div>
                  <span class="label">Termina</span>
                  <strong>{{ e.endsAt | date: "EEEE d 'de' MMMM, h:mm a" }}</strong>
                </div>
              </div>
              @if (e.address) {
                <p>📍 {{ e.address }}</p>
              }
              <p>{{ e.description || 'El organizador aún no agregó una descripción.' }}</p>
              <div class="row">
                <span class="small muted">Organiza</span>
                <a class="row" style="gap:.5rem" [routerLink]="e.organizer.id === 'system' ? null : ['/parche/perfil', e.organizer.id]">
                  <app-avatar [name]="e.organizer.name" [url]="e.organizer.avatarUrl" [size]="32" />
                  <strong>{{ e.organizer.name }}</strong>
                </a>
                <span class="spacer"></span>
                @if (canDelete()) {
                  <button class="btn btn-sm btn-danger" (click)="remove()">Eliminar evento</button>
                }
              </div>
            </section>
            <app-wall target="events" [targetId]="e.id" (changed)="reload()" style="display:block;margin-top:2rem" />
          </div>
          <aside>
            <app-map-view [markers]="marker()" [zoom]="15" height="320px" />
            <a class="btn btn-ghost btn-block" style="margin-top:.75rem" target="_blank" rel="noopener"
              [href]="'https://www.google.com/maps/dir/?api=1&destination=' + e.location.lat + ',' + e.location.lng">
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
    .overlay { position: absolute; inset: auto 0 0 0; padding: 2rem; color: #fff; background: linear-gradient(transparent, rgb(0 0 0 / 65%)); }
    .overlay h1 { color: #fff; font-size: clamp(2rem, 5vw, 3.2rem); margin: .5rem 0; }
    .layout { display: grid; grid-template-columns: minmax(0, 2fr) minmax(280px, 1fr); gap: 2rem; align-items: start; }
    aside { position: sticky; top: 90px; }
    @media (max-width: 900px) { .layout { grid-template-columns: 1fr; } aside { position: static; } }
    .when { display: grid; grid-template-columns: 1fr 1fr; gap: 1rem; padding: 1rem; background: var(--p-yellow-100); border-radius: 12px; margin-bottom: 1rem; }
    .when .label { display: block; font-size: .75rem; text-transform: uppercase; font-weight: 700; color: var(--muted); }
    .when strong::first-letter { text-transform: uppercase; }
  `,
})
export class EventDetailPage {
  private readonly api = inject(ParcheApi);
  private readonly router = inject(Router);
  private readonly toast = inject(ToastService);
  private readonly auth = inject(AuthService);
  readonly id = input.required<string>();

  protected readonly event = signal<ParcheEvent | null>(null);
  protected readonly cat = computed(() => EVENT_CATEGORIES[this.event()?.category ?? 'OTRO']);
  protected readonly isPast = computed(() => {
    const e = this.event();
    return e ? new Date(e.endsAt).getTime() < Date.now() : false;
  });
  protected readonly canDelete = computed(() => {
    const e = this.event();
    return Boolean(e && (e.organizer.id === this.auth.user()?.id || this.auth.hasRole('EDITOR_PARCHE')));
  });
  protected readonly marker = computed<MapMarker[]>(() => {
    const e = this.event();
    return e ? [{ id: e.id, lat: e.location.lat, lng: e.location.lng, title: e.title, kind: 'event', emoji: this.cat().emoji }] : [];
  });

  constructor() {
    effect(() => {
      this.id();
      this.reload();
    });
  }

  protected reload(): void {
    this.api.event(this.id()).subscribe((e) => this.event.set(e));
  }

  protected remove(): void {
    if (!confirm('¿Eliminar este evento y su muro?')) return;
    this.api.deleteEvent(this.id()).subscribe(() => {
      this.toast.success('Evento eliminado');
      this.router.navigateByUrl('/parche/eventos');
    });
  }
}
