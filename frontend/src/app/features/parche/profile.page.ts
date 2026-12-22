import { DatePipe } from '@angular/common';
import { Component, computed, effect, inject, input, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { AuthService } from '../../core/auth/auth.service';
import { ProfilePage as ProfileData } from '../../core/models';
import { ToastService } from '../../core/notifications/toast.service';
import { ParcheApi } from '../../core/services/parche.api';
import { Avatar } from '../../shared/avatar';
import { ImageUpload } from '../../shared/image-upload';
import { EventCard } from '../../shared/parche-cards';
import { StarRating } from '../../shared/star-rating';
import { TimeAgoPipe } from '../../shared/time-ago.pipe';

type Tab = 'posts' | 'events';

/** Perfil "tipo red social": portada, avatar, estadísticas, instantáneas y eventos creados. */
@Component({
  selector: 'app-profile-page',
  imports: [DatePipe, FormsModule, RouterLink, Avatar, ImageUpload, EventCard, StarRating, TimeAgoPipe],
  template: `
    <main class="page container">
      @if (data(); as d) {
        <section class="profile-head card">
          <div class="cover-photo" [style.background-image]="d.profile.coverUrl ? 'url(' + d.profile.coverUrl + ')' : null"></div>
          <div class="identity">
            <app-avatar [name]="d.profile.displayName" [url]="d.profile.avatarUrl" [size]="132" />
            <div class="who">
              <h1>{{ d.profile.displayName }}</h1>
              <p class="muted">📍 {{ d.profile.city }} @if (d.profile.memberSince) { · Parchando desde {{ d.profile.memberSince | date: 'MMMM y' }} }</p>
              @if (d.profile.bio) {
                <p>{{ d.profile.bio }}</p>
              }
            </div>
            @if (isMe()) {
              <button class="btn btn-ghost" (click)="toggleEdit()">{{ editing() ? 'Cerrar' : '✏️ Editar perfil' }}</button>
            }
          </div>
          <div class="stats">
            <div><strong>{{ d.stats.postsCount }}</strong><span>Instantáneas</span></div>
            <div><strong>{{ d.stats.placesVisited }}</strong><span>Sitios visitados</span></div>
            <div><strong>{{ d.stats.eventsAttended }}</strong><span>Eventos vividos</span></div>
            <div><strong>{{ d.stats.eventsCreated }}</strong><span>Eventos creados</span></div>
          </div>
        </section>

        @if (editing()) {
          <form class="panel edit" (ngSubmit)="save()">
            <div class="form-grid">
              <div class="field">
                <label for="displayName">Nombre visible</label>
                <input id="displayName" class="input" name="displayName" [(ngModel)]="draft.displayName" />
              </div>
              <div class="field">
                <label for="city">Ciudad</label>
                <input id="city" class="input" name="city" [(ngModel)]="draft.city" />
              </div>
              <div class="field full">
                <label for="bio">Sobre mí</label>
                <textarea id="bio" class="input" name="bio" rows="3" [(ngModel)]="draft.bio" placeholder="Cuéntale a la gente qué te gusta parchar"></textarea>
              </div>
              <div class="field">
                <span class="label">Foto de perfil</span>
                <app-image-upload purpose="avatar" [(value)]="avatar" label="Tu foto" />
              </div>
              <div class="field">
                <span class="label">Portada</span>
                <app-image-upload purpose="profile-cover" [(value)]="coverPhoto" label="Imagen de portada" />
              </div>
            </div>
            <div class="form-actions">
              <button class="btn btn-primary" type="submit" [disabled]="saving()">Guardar cambios</button>
            </div>
          </form>
        }

        <div class="chips tabs">
          <button class="chip" [class.active]="tab() === 'posts'" (click)="tab.set('posts')">📸 Instantáneas ({{ d.posts.length }})</button>
          <button class="chip" [class.active]="tab() === 'events'" (click)="tab.set('events')">📅 Eventos creados ({{ d.events.length }})</button>
          @if (isMe()) {
            <span class="spacer"></span>
            <a class="btn btn-primary btn-sm" routerLink="/parche/eventos/nuevo">＋ Crear evento</a>
          }
        </div>

        @if (tab() === 'posts') {
          <div class="posts">
            @for (p of d.posts; track p.id) {
              <a class="card card-hover post" [routerLink]="['/parche', p.target.type === 'PLACE' ? 'sitios' : 'eventos', p.target.id]">
                @if (p.thumbUrl || p.photoUrl) {
                  <img [src]="p.thumbUrl || p.photoUrl" [alt]="p.target.name" loading="lazy" />
                } @else {
                  <div class="no-photo">💬</div>
                }
                <div class="card-body">
                  <strong>{{ p.target.type === 'PLACE' ? '📍' : '📅' }} {{ p.target.name }}</strong>
                  <div class="row small" style="margin:.3rem 0"><app-stars [value]="p.rating" /><span class="muted">{{ p.createdAt | timeAgo }}</span></div>
                  @if (p.comment) {
                    <p class="small" style="margin:0">{{ p.comment }}</p>
                  }
                </div>
              </a>
            } @empty {
              <div class="empty-state" style="grid-column:1/-1">
                <div class="empty-icon">📷</div>
                {{ isMe() ? 'Visita un sitio o evento y comparte tu primera instantánea.' : 'Todavía no ha compartido instantáneas.' }}
                @if (isMe()) {
                  <div style="margin-top:1rem"><a class="btn btn-primary" routerLink="/parche/sitios">Explorar sitios</a></div>
                }
              </div>
            }
          </div>
        } @else {
          <div class="grid-cards">
            @for (e of d.events; track e.id) {
              <app-event-card [event]="e" />
            } @empty {
              <div class="empty-state" style="grid-column:1/-1">Aún no ha creado eventos.</div>
            }
          </div>
        }
      } @else if (notFound()) {
        <div class="empty-state"><div class="empty-icon">🙈</div>Este perfil no existe.</div>
      } @else {
        <div class="skeleton" style="min-height:360px"></div>
      }
    </main>
  `,
  styles: `
    .profile-head { margin-bottom: 1.5rem; }
    .cover-photo { height: 240px; background: linear-gradient(120deg, var(--p-yellow), #ffb703 40%, var(--p-red)); background-size: cover; background-position: center; }
    .identity { display: flex; align-items: flex-end; gap: 1.5rem; padding: 0 2rem; margin-top: -66px; flex-wrap: wrap; }
    .identity app-avatar { filter: drop-shadow(0 8px 18px rgb(0 0 0 / 18%)); }
    .who { flex: 1; min-width: 240px; padding-top: 72px; }
    .who h1 { font-size: 2.1rem; margin: 0; }
    .who p { margin: .25rem 0; }
    .identity .btn { margin-bottom: .5rem; }
    .stats { display: grid; grid-template-columns: repeat(4, 1fr); border-top: 1px solid var(--line); margin-top: 1.25rem; }
    .stats div { display: grid; justify-items: center; padding: 1rem .5rem; }
    .stats div + div { border-left: 1px solid var(--line); }
    .stats strong { font: 700 1.6rem var(--font-parche); color: var(--p-red); }
    .stats span { font-size: .8rem; color: var(--muted); text-align: center; }
    @media (max-width: 640px) { .stats { grid-template-columns: repeat(2, 1fr); } .identity { padding: 0 1rem; } }
    .edit { margin-bottom: 1.5rem; }
    .tabs { margin-bottom: 1.25rem; align-items: center; }
    .posts { display: grid; grid-template-columns: repeat(auto-fill, minmax(230px, 1fr)); gap: 1.2rem; }
    .post img, .no-photo { width: 100%; aspect-ratio: 1; object-fit: cover; }
    .no-photo { display: grid; place-items: center; font-size: 3rem; background: var(--p-yellow-100); }
  `,
})
export class ProfilePage {
  private readonly api = inject(ParcheApi);
  private readonly toast = inject(ToastService);
  private readonly auth = inject(AuthService);

  /** /parche/perfil/:userId — vacío = mi perfil. */
  readonly userId = input<string>();

  protected readonly data = signal<ProfileData | null>(null);
  protected readonly notFound = signal(false);
  protected readonly editing = signal(false);
  protected readonly saving = signal(false);
  protected readonly tab = signal<Tab>('posts');
  protected readonly avatar = signal<string | null>(null);
  protected readonly coverPhoto = signal<string | null>(null);
  protected draft = { displayName: '', bio: '', city: '' };

  protected readonly isMe = computed(() => {
    const id = this.userId();
    return !id || id === this.auth.user()?.id;
  });

  constructor() {
    effect(() => {
      const isMe = this.isMe();
      const id = this.userId();
      this.data.set(null);
      this.notFound.set(false);
      this.editing.set(false);
      const request = isMe ? this.api.myProfile() : this.api.profile(id!);
      request.subscribe({ next: (d) => this.data.set(d), error: () => this.notFound.set(true) });
    });
  }

  protected toggleEdit(): void {
    const profile = this.data()?.profile;
    if (!profile) return;
    if (!this.editing()) {
      this.draft = { displayName: profile.displayName, bio: profile.bio, city: profile.city };
      this.avatar.set(profile.avatarUrl ?? null);
      this.coverPhoto.set(profile.coverUrl ?? null);
    }
    this.editing.update((v) => !v);
  }

  protected save(): void {
    this.saving.set(true);
    this.api
      .updateMyProfile({ ...this.draft, avatarUrl: this.avatar(), coverUrl: this.coverPhoto() })
      .subscribe({
        next: (d) => {
          this.data.set(d);
          this.editing.set(false);
          this.saving.set(false);
          this.toast.success('Perfil actualizado');
        },
        error: () => this.saving.set(false),
      });
  }
}
