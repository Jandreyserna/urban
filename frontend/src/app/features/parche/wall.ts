import { Component, effect, inject, input, output, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../core/auth/auth.service';
import { WallPost, WallTarget } from '../../core/models';
import { ToastService } from '../../core/notifications/toast.service';
import { ParcheApi } from '../../core/services/parche.api';
import { Avatar } from '../../shared/avatar';
import { ImageUpload } from '../../shared/image-upload';
import { StarRating } from '../../shared/star-rating';
import { TimeAgoPipe } from '../../shared/time-ago.pipe';

/**
 * Muro de instantáneas de un sitio o evento: la gente sube una foto, un comentario
 * y una calificación de 1 a 5. Emite (changed) para que la página refresque sus estadísticas.
 */
@Component({
  selector: 'app-wall',
  imports: [FormsModule, RouterLink, Avatar, ImageUpload, StarRating, TimeAgoPipe],
  template: `
    <section class="wall">
      <h2 class="section-title">Muro de instantáneas</h2>

      @if (auth.user(); as user) {
        <form class="panel composer" (ngSubmit)="publish()">
          <div class="row" style="flex-wrap:nowrap;align-items:flex-start">
            <app-avatar [name]="user.name" />
            <div class="stack" style="flex:1;gap:.75rem">
              <textarea class="input" name="comment" [(ngModel)]="comment" rows="2" style="min-height:70px"
                placeholder="¿Cómo te fue? Cuéntale a la gente…"></textarea>
              <app-image-upload purpose="wall-photo" label="Agrega tu instantánea" [(value)]="photo" (uploaded)="thumb.set($event?.thumbUrl ?? null)" [minHeight]="110" />
              <div class="row">
                <span class="small" style="font-weight:600">Tu calificación</span>
                <app-stars [editable]="true" [(value)]="rating" />
                <span class="spacer"></span>
                <button class="btn btn-primary" type="submit" [disabled]="!canPublish() || sending()">
                  @if (sending()) {
                    <span class="spinner"></span>
                  }
                  Publicar
                </button>
              </div>
            </div>
          </div>
        </form>
      } @else {
        <div class="panel row">
          <span>📸 ¿Fuiste? Inicia sesión para compartir tu instantánea y calificar.</span>
          <span class="spacer"></span>
          <a class="btn btn-primary btn-sm" routerLink="/login" [queryParams]="{ redirect: router.url }">Ingresar</a>
        </div>
      }

      <div class="posts">
        @for (post of posts(); track post.id) {
          <article class="card post">
            <header class="row">
              <a [routerLink]="['/parche/perfil', post.author.id]" class="row" style="gap:.6rem">
                <app-avatar [name]="post.author.name" [url]="post.author.avatarUrl" [size]="38" />
                <div>
                  <strong>{{ post.author.name }}</strong>
                  <div class="small muted">{{ post.createdAt | timeAgo }}</div>
                </div>
              </a>
              <span class="spacer"></span>
              <app-stars [value]="post.rating" />
            </header>
            @if (post.photoUrl) {
              <img [src]="post.photoUrl" alt="Instantánea de {{ post.author.name }}" loading="lazy" />
            }
            @if (post.comment) {
              <p>{{ post.comment }}</p>
            }
            @if (post.author.id === auth.user()?.id || auth.isSuperAdmin()) {
              <button class="btn btn-sm btn-danger" style="margin:0 1rem 1rem" (click)="remove(post)">Borrar</button>
            }
          </article>
        } @empty {
          <div class="empty-state">
            <div class="empty-icon">📷</div>
            Nadie ha compartido todavía. ¡Sé el primero en dejar tu instantánea!
          </div>
        }
      </div>
    </section>
  `,
  styles: `
    .composer { margin-bottom: 1.5rem; }
    .posts { display: grid; gap: 1.2rem; }
    .post header { padding: 1rem 1rem .75rem; }
    .post img { width: 100%; max-height: 520px; object-fit: cover; }
    .post p { padding: .9rem 1rem 0; }
  `,
})
export class Wall {
  private readonly api = inject(ParcheApi);
  private readonly toast = inject(ToastService);
  protected readonly auth = inject(AuthService);
  protected readonly router = inject(Router);

  readonly target = input.required<WallTarget>();
  readonly targetId = input.required<string>();
  readonly changed = output<void>();

  protected readonly posts = signal<WallPost[]>([]);
  protected readonly photo = signal<string | null>(null);
  protected readonly thumb = signal<string | null>(null);
  protected readonly rating = signal(0);
  protected readonly sending = signal(false);
  protected comment = '';

  constructor() {
    effect(() => {
      const target = this.target();
      const id = this.targetId();
      this.api.wall(target, id).subscribe((r) => this.posts.set(r.items));
    });
  }

  protected canPublish(): boolean {
    return this.rating() > 0 && (Boolean(this.photo()) || this.comment.trim().length > 0);
  }

  protected publish(): void {
    if (!this.canPublish()) {
      this.toast.error('Agrega una foto o un comentario, y tu calificación');
      return;
    }
    this.sending.set(true);
    this.api
      .publishOnWall(this.target(), this.targetId(), {
        comment: this.comment.trim() || undefined,
        photoUrl: this.photo(),
        thumbUrl: this.thumb(),
        rating: this.rating(),
      })
      .subscribe({
        next: (post) => {
          this.posts.update((list) => [post, ...list]);
          this.comment = '';
          this.photo.set(null);
          this.thumb.set(null);
          this.rating.set(0);
          this.sending.set(false);
          this.toast.success('¡Instantánea publicada!');
          this.changed.emit();
        },
        error: () => this.sending.set(false),
      });
  }

  protected remove(post: WallPost): void {
    if (!confirm('¿Borrar esta instantánea?')) return;
    this.api.deletePost(post.id).subscribe(() => {
      this.posts.update((list) => list.filter((p) => p.id !== post.id));
      this.changed.emit();
    });
  }
}
