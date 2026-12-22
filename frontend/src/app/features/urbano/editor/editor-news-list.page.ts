import { DatePipe } from '@angular/common';
import { Component, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { AuthService } from '../../../core/auth/auth.service';
import { News, NewsStatus } from '../../../core/models';
import { ToastService } from '../../../core/notifications/toast.service';
import { NewsApi } from '../../../core/services/news.api';

@Component({
  selector: 'app-editor-news-list-page',
  imports: [RouterLink, DatePipe],
  template: `
    <main class="page container">
      <div class="section-head">
        <div>
          <h1 class="section-title">Panel editorial</h1>
          <p class="muted" style="margin:0">
            {{ auth.isSuperAdmin() ? 'Como super admin ves las noticias de todos los editores.' : 'Tus noticias: borradores y publicadas.' }}
          </p>
        </div>
        <a class="btn btn-primary" routerLink="/urbano/editor/nueva">＋ Nueva noticia</a>
      </div>

      <div class="chips" style="margin-bottom:1rem">
        @for (f of filters; track f.label) {
          <button class="chip" [class.active]="status() === f.value" (click)="setStatus(f.value)">{{ f.label }}</button>
        }
      </div>

      <div class="panel table-wrap">
        <table class="table">
          <thead>
            <tr>
              <th>Noticia</th>
              <th class="hide-sm">Categoría</th>
              <th>Estado</th>
              <th class="hide-sm">Actualizada</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            @for (n of items(); track n.id) {
              <tr>
                <td>
                  <div class="row" style="flex-wrap:nowrap">
                    <div class="thumb" [style.background]="n.category.color">
                      @if (n.coverImageUrl) {
                        <img [src]="n.coverImageUrl" alt="" />
                      } @else {
                        {{ n.category.emoji }}
                      }
                    </div>
                    <div>
                      <strong>{{ n.title }}</strong>
                      <div class="small muted">{{ n.author.name }} · 👀 {{ n.views }}</div>
                    </div>
                  </div>
                </td>
                <td class="hide-sm">{{ n.category.emoji }} {{ n.category.name }}</td>
                <td>
                  <span class="badge" [class.badge-success]="n.status === 'PUBLISHED'" [class.badge-muted]="n.status === 'DRAFT'">
                    {{ n.status === 'PUBLISHED' ? 'Publicada' : 'Borrador' }}
                  </span>
                </td>
                <td class="hide-sm small muted">{{ n.updatedAt | date: 'd MMM, h:mm a' }}</td>
                <td>
                  <div class="row" style="justify-content:flex-end;flex-wrap:nowrap">
                    @if (n.status === 'PUBLISHED') {
                      <a class="btn btn-sm btn-ghost" [routerLink]="['/urbano/noticia', n.slug]">Ver</a>
                    }
                    <a class="btn btn-sm btn-ghost" [routerLink]="['/urbano/editor', n.id]">Editar</a>
                    <button class="btn btn-sm btn-ghost" (click)="toggle(n)">
                      {{ n.status === 'PUBLISHED' ? 'Despublicar' : 'Publicar' }}
                    </button>
                    <button class="btn btn-sm btn-danger" (click)="remove(n)">Eliminar</button>
                  </div>
                </td>
              </tr>
            } @empty {
              <tr>
                <td colspan="5">
                  <div class="empty-state">
                    <div class="empty-icon">📝</div>
                    {{ loading() ? 'Cargando…' : 'Aún no hay noticias aquí. ¡Escribe la primera!' }}
                  </div>
                </td>
              </tr>
            }
          </tbody>
        </table>
      </div>
    </main>
  `,
  styles: `
    .thumb { width: 56px; height: 42px; border-radius: 8px; flex: none; overflow: hidden; display: grid; place-items: center; font-size: 1.3rem; }
    .thumb img { width: 100%; height: 100%; object-fit: cover; }
  `,
})
export class EditorNewsListPage {
  private readonly api = inject(NewsApi);
  private readonly toast = inject(ToastService);
  protected readonly auth = inject(AuthService);

  protected readonly items = signal<News[]>([]);
  protected readonly status = signal<NewsStatus | undefined>(undefined);
  protected readonly loading = signal(true);
  protected readonly filters: { label: string; value: NewsStatus | undefined }[] = [
    { label: 'Todas', value: undefined },
    { label: 'Publicadas', value: 'PUBLISHED' },
    { label: 'Borradores', value: 'DRAFT' },
  ];

  constructor() {
    this.load();
  }

  protected setStatus(status: NewsStatus | undefined): void {
    this.status.set(status);
    this.load();
  }

  protected toggle(news: News): void {
    const next: NewsStatus = news.status === 'PUBLISHED' ? 'DRAFT' : 'PUBLISHED';
    this.api.setStatus(news.id, next).subscribe((updated) => {
      this.items.update((list) => list.map((n) => (n.id === updated.id ? updated : n)));
      this.toast.success(next === 'PUBLISHED' ? 'Noticia publicada 🎉' : 'La noticia volvió a borrador');
    });
  }

  protected remove(news: News): void {
    if (!confirm(`¿Eliminar "${news.title}"? Esta acción no se puede deshacer.`)) return;
    this.api.remove(news.id).subscribe(() => {
      this.items.update((list) => list.filter((n) => n.id !== news.id));
      this.toast.success('Noticia eliminada');
    });
  }

  private load(): void {
    this.loading.set(true);
    this.api.editorList(this.status()).subscribe({
      next: (r) => {
        this.items.set(r.items);
        this.loading.set(false);
      },
      error: () => this.loading.set(false),
    });
  }
}
