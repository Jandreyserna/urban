import { Component, effect, inject, input, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { ApiError } from '../../../core/http/api-error';
import { Category, NewsInput, NewsStatus } from '../../../core/models';
import { ToastService } from '../../../core/notifications/toast.service';
import { NewsApi } from '../../../core/services/news.api';
import { ImageUpload } from '../../../shared/image-upload';

@Component({
  selector: 'app-editor-news-form-page',
  imports: [ReactiveFormsModule, RouterLink, ImageUpload],
  template: `
    <main class="page container" style="max-width:920px">
      <a class="small muted" routerLink="/urbano/editor">← Volver al panel</a>
      <h1 class="section-title" style="margin-top:.75rem">{{ id() ? 'Editar noticia' : 'Nueva noticia' }}</h1>

      <form class="panel" [formGroup]="form" (ngSubmit)="save('DRAFT')">
        <div class="form-grid">
          <div class="field full">
            <label for="title">Titular</label>
            <input id="title" class="input" formControlName="title" placeholder="Un titular que enganche (y que sea verdad)" />
            @if (errors()['title']; as e) {
              <span class="error">{{ e }}</span>
            }
          </div>

          <div class="field full">
            <label for="summary">Resumen</label>
            <textarea id="summary" class="input" formControlName="summary" rows="2" style="min-height:70px"></textarea>
            <span class="hint">{{ form.controls.summary.value.length }}/400 · Aparece en las tarjetas y como entradilla.</span>
            @if (errors()['summary']; as e) {
              <span class="error">{{ e }}</span>
            }
          </div>

          <div class="field">
            <label for="category">Tipo / categoría</label>
            <select id="category" class="input" formControlName="categoryId">
              <option [ngValue]="0" disabled>Selecciona una categoría</option>
              @for (c of categories(); track c.id) {
                <option [ngValue]="c.id">{{ c.emoji }} {{ c.name }}</option>
              }
            </select>
          </div>

          <div class="field" style="align-content:end">
            <label class="checkbox">
              <input type="checkbox" formControlName="featured" />
              ⭐ Destacar en la portada
            </label>
          </div>

          <div class="field full">
            <span class="label">Imagen de portada</span>
            <app-image-upload purpose="news-cover" label="Sube la portada de la noticia" [(value)]="cover" [minHeight]="180" />
          </div>

          <div class="field full">
            <label for="body">Contenido</label>
            <textarea id="body" class="input" formControlName="body" rows="14"
              placeholder="Escribe la noticia. Separa los párrafos con una línea en blanco."></textarea>
            @if (errors()['body']; as e) {
              <span class="error">{{ e }}</span>
            }
          </div>
        </div>

        <div class="form-actions">
          <a class="btn btn-ghost" routerLink="/urbano/editor">Cancelar</a>
          <button type="submit" class="btn btn-ghost" [disabled]="form.invalid || saving()">Guardar borrador</button>
          <button type="button" class="btn btn-primary" [disabled]="form.invalid || saving()" (click)="save('PUBLISHED')">
            @if (saving()) {
              <span class="spinner"></span>
            }
            Publicar
          </button>
        </div>
      </form>
    </main>
  `,
})
export class EditorNewsFormPage {
  private readonly api = inject(NewsApi);
  private readonly router = inject(Router);
  private readonly toast = inject(ToastService);

  /** :id de la ruta (vacío al crear). */
  readonly id = input<string>();

  protected readonly categories = signal<Category[]>([]);
  protected readonly cover = signal<string | null>(null);
  protected readonly saving = signal(false);
  protected readonly errors = signal<Record<string, string>>({});

  protected readonly form = inject(FormBuilder).nonNullable.group({
    title: ['', [Validators.required, Validators.minLength(5), Validators.maxLength(200)]],
    summary: ['', [Validators.required, Validators.minLength(10), Validators.maxLength(400)]],
    body: ['', [Validators.required, Validators.minLength(20)]],
    categoryId: [0, Validators.min(1)],
    featured: [false],
  });

  constructor() {
    this.api.categories().subscribe((c) => this.categories.set(c));
    effect(() => {
      const id = this.id();
      if (!id) return;
      this.api.editorGet(id).subscribe((n) => {
        this.form.patchValue({
          title: n.title,
          summary: n.summary,
          body: n.body ?? '',
          categoryId: n.category.id,
          featured: n.featured,
        });
        this.cover.set(n.coverImageUrl);
      });
    });
  }

  protected save(status: NewsStatus): void {
    if (this.form.invalid) return;
    const input: NewsInput = { ...this.form.getRawValue(), coverImageUrl: this.cover(), status };
    const id = this.id();
    this.saving.set(true);
    this.errors.set({});

    const request = id ? this.api.update(id, input) : this.api.create(input);
    request.subscribe({
      next: () => {
        this.toast.success(status === 'PUBLISHED' ? '¡Noticia publicada! 🎉' : 'Borrador guardado');
        this.router.navigateByUrl('/urbano/editor');
      },
      error: (err: ApiError) => {
        this.saving.set(false);
        this.errors.set(err.fieldErrors());
      },
    });
  }
}
