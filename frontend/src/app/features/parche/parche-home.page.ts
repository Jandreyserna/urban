import { Component, computed, inject, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../core/auth/auth.service';
import { CONTENT_TYPES, EVENT_CATEGORIES, PLACE_CATEGORIES } from '../../core/catalogs';
import { ContentType, EntertainmentContent, MapData, ParcheEvent, Place } from '../../core/models';
import { ToastService } from '../../core/notifications/toast.service';
import { ParcheApi } from '../../core/services/parche.api';
import { MapMarker, MapView } from '../../shared/map-view';
import { EventCard, PlaceCard } from '../../shared/parche-cards';
import { TimeAgoPipe } from '../../shared/time-ago.pipe';
import { youtubeEmbed } from './youtube';
import { SafeUrlPipe } from './safe-url.pipe';

@Component({
  selector: 'app-parche-home-page',
  imports: [RouterLink, MapView, EventCard, PlaceCard, TimeAgoPipe, SafeUrlPipe],
  template: `
    <section class="hero">
      <div class="container hero-inner">
        <div>
          <span class="hello">¡Quiubo, parcero!</span>
          <h1>¿Qué hay pa' hacer en <mark>Pereira</mark>?</h1>
          <p>Sitios para conocer, planes, eventos en el mapa y lo que la gente está viviendo hoy.</p>
          <div class="row">
            <a class="btn btn-primary" routerLink="/parche/eventos">Ver eventos</a>
            <a class="btn btn-accent" routerLink="/parche/sitios">Explorar sitios</a>
            <a class="btn btn-ghost" routerLink="/parche/eventos/nuevo">＋ Crear evento</a>
          </div>
        </div>
        <img src="brand/logo-parche.jpg" alt="Parche Pereirano" class="hero-logo" />
      </div>
    </section>

    <main class="container">
      <section class="section">
        <div class="section-head">
          <h2 class="section-title">El mapa del parche</h2>
          <div class="row small">
            <span class="legend"><i style="background:var(--p-red)"></i> Sitios turísticos</span>
            <span class="legend"><i style="background:var(--p-yellow)"></i> Eventos próximos</span>
          </div>
        </div>
        <app-map-view [markers]="markers()" height="460px" (markerClick)="openMarker($event)" />
      </section>

      <section class="section">
        <div class="section-head">
          <h2 class="section-title">Próximos eventos</h2>
          <a class="btn btn-ghost btn-sm" routerLink="/parche/eventos">Ver todos</a>
        </div>
        <div class="grid-cards three">
          @for (e of events(); track e.id) {
            <app-event-card [event]="e" />
          } @empty {
            <div class="empty-state" style="grid-column:1/-1">No hay eventos próximos. ¡Crea el primero!</div>
          }
        </div>
      </section>

      <section class="section">
        <div class="section-head">
          <h2 class="section-title">Entretenimiento</h2>
          <div class="row">
            <div class="chips">
              <button class="chip" [class.active]="!contentType()" (click)="filterContent(undefined)">Todo</button>
              @for (t of contentTypes; track t[0]) {
                <button class="chip" [class.active]="contentType() === t[0]" (click)="filterContent(t[0])">{{ t[1].emoji }} {{ t[1].label }}</button>
              }
            </div>
            @if (auth.isEditorParche()) {
              <a class="btn btn-primary btn-sm" routerLink="/parche/contenido/nuevo">＋ Publicar</a>
            }
          </div>
        </div>
        <div class="contents">
          @for (c of contents(); track c.id) {
            <article class="card content">
              @if (c.type === 'VIDEO' && embed(c.videoUrl); as src) {
                <div class="video"><iframe [src]="src | safeUrl" title="{{ c.title }}" allowfullscreen loading="lazy"></iframe></div>
              } @else if (c.mediaUrl) {
                <img [src]="c.mediaUrl" [alt]="c.title" loading="lazy" />
              }
              <div class="card-body">
                <div class="row" style="justify-content:space-between">
                  <span class="badge" [style.background]="typeMeta[c.type].color" style="color:#fff">
                    {{ typeMeta[c.type].emoji }} {{ typeMeta[c.type].label }}
                  </span>
                  <span class="small muted">{{ c.createdAt | timeAgo }}</span>
                </div>
                <h3>{{ c.title }}</h3>
                @if (c.body) {
                  <p>{{ c.body }}</p>
                }
                @if (c.type === 'VIDEO' && c.videoUrl && !embed(c.videoUrl)) {
                  <a class="btn btn-sm btn-ghost" [href]="c.videoUrl" target="_blank" rel="noopener">▶ Ver video</a>
                }
                <div class="chips">
                  @for (tag of c.tags; track tag) {
                    <span class="small muted">#{{ tag }}</span>
                  }
                </div>
                @if (auth.isEditorParche()) {
                  <button class="btn btn-sm btn-danger" style="margin-top:.75rem" (click)="removeContent(c)">Eliminar</button>
                }
              </div>
            </article>
          } @empty {
            <div class="empty-state">Pronto habrá contenido nuevo 🎬</div>
          }
        </div>
      </section>

      <section class="section">
        <div class="section-head">
          <h2 class="section-title">Sitios para conocer</h2>
          <a class="btn btn-ghost btn-sm" routerLink="/parche/sitios">Ver todos</a>
        </div>
        <div class="grid-cards">
          @for (p of places(); track p.id) {
            <app-place-card [place]="p" />
          }
        </div>
      </section>
    </main>
  `,
  styles: `
    .hero { background:
        radial-gradient(circle at 85% 30%, rgb(227 38 46 / 14%) 0 120px, transparent 260px),
        radial-gradient(circle at 10% 0%, rgb(247 198 0 / 45%) 0 160px, transparent 340px), #fff8de;
      border-bottom: 1px solid #f3e7b5; }
    .hero-inner { display: flex; align-items: center; justify-content: space-between; gap: 2rem; padding: 3.5rem 0; }
    .hello { font: 400 1.5rem var(--font-script); color: var(--p-red); }
    h1 { font-size: clamp(2.2rem, 5vw, 3.6rem); max-width: 640px; }
    mark { background: linear-gradient(transparent 60%, var(--p-yellow) 60%); color: inherit; }
    .hero p { font-size: 1.15rem; max-width: 560px; color: #5a4a3a; }
    .hero-logo { width: 220px; height: 220px; border-radius: 50%; object-fit: cover; box-shadow: var(--shadow-lg); border: 6px solid #fff; transform: rotate(-4deg); }
    @media (max-width: 760px) { .hero-logo { display: none; } }
    .legend { display: inline-flex; align-items: center; gap: .4rem; }
    .legend i { width: 14px; height: 14px; border-radius: 50%; border: 2px solid #fff; box-shadow: var(--shadow-sm); }
    .contents { display: grid; grid-template-columns: repeat(auto-fill, minmax(300px, 1fr)); gap: 1.4rem; align-items: start; }
    .content { display: block; }
    .content h3 { font-size: 1.25rem; margin: .6rem 0 .4rem; }
    .content img { width: 100%; }
    .video { aspect-ratio: 16/9; }
    .video iframe { width: 100%; height: 100%; border: 0; }
  `,
})
export class ParcheHomePage {
  private readonly api = inject(ParcheApi);
  private readonly router = inject(Router);
  private readonly toast = inject(ToastService);
  protected readonly auth = inject(AuthService);

  protected readonly mapData = signal<MapData>({ places: [], events: [] });
  protected readonly events = signal<ParcheEvent[]>([]);
  protected readonly places = signal<Place[]>([]);
  protected readonly contents = signal<EntertainmentContent[]>([]);
  protected readonly contentType = signal<ContentType | undefined>(undefined);

  protected readonly typeMeta = CONTENT_TYPES;
  protected readonly contentTypes = Object.entries(CONTENT_TYPES) as [ContentType, (typeof CONTENT_TYPES)[ContentType]][];
  protected readonly embed = youtubeEmbed;

  protected readonly markers = computed<MapMarker[]>(() => [
    ...this.mapData().places.map((p) => ({
      id: p.id,
      lat: p.location.lat,
      lng: p.location.lng,
      title: p.name,
      subtitle: PLACE_CATEGORIES[p.category].label,
      kind: 'place' as const,
      emoji: PLACE_CATEGORIES[p.category].emoji,
    })),
    ...this.mapData().events.map((e) => ({
      id: e.id,
      lat: e.location.lat,
      lng: e.location.lng,
      title: e.title,
      subtitle: new Date(e.startsAt).toLocaleString('es-CO', { dateStyle: 'medium', timeStyle: 'short' }),
      kind: 'event' as const,
      emoji: EVENT_CATEGORIES[e.category].emoji,
    })),
  ]);

  constructor() {
    this.api.map().subscribe((d) => this.mapData.set(d));
    this.api.events({ when: 'upcoming', limit: 3 }).subscribe((r) => this.events.set(r.items));
    this.api.places({ limit: 6 }).subscribe((r) => this.places.set(r.items));
    this.loadContents();
  }

  protected openMarker(marker: MapMarker): void {
    this.router.navigate(['/parche', marker.kind === 'place' ? 'sitios' : 'eventos', marker.id]);
  }

  protected filterContent(type: ContentType | undefined): void {
    this.contentType.set(type);
    this.loadContents();
  }

  protected removeContent(content: EntertainmentContent): void {
    if (!confirm(`¿Eliminar "${content.title}"?`)) return;
    this.api.deleteContent(content.id).subscribe(() => {
      this.contents.update((list) => list.filter((c) => c.id !== content.id));
      this.toast.success('Contenido eliminado');
    });
  }

  private loadContents(): void {
    this.api.contents({ type: this.contentType(), limit: 9 }).subscribe((r) => this.contents.set(r.items));
  }
}
