import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { CONTENT_TYPES } from '../../core/catalogs';
import { ApiError } from '../../core/http/api-error';
import { ContentType } from '../../core/models';
import { ToastService } from '../../core/notifications/toast.service';
import { ParcheApi } from '../../core/services/parche.api';
import { ImageUpload } from '../../shared/image-upload';

/** Publicación de contenido de entretenimiento (editores de Parche). */
@Component({
  selector: 'app-content-form-page',
  imports: [ReactiveFormsModule, RouterLink, ImageUpload],
  template: `
    <main class="page container" style="max-width:820px">
      <a class="small muted" routerLink="/parche">← Parche Pereirano</a>
      <h1 class="section-title" style="margin-top:.75rem">Publicar entretenimiento</h1>

      <form class="panel" [formGroup]="form" (ngSubmit)="submit()">
        <div class="field" style="margin-bottom:1rem">
          <span class="label">Tipo de contenido</span>
          <div class="chips">
            @for (t of types; track t[0]) {
              <button type="button" class="chip" [class.active]="form.controls.type.value === t[0]" (click)="form.controls.type.setValue(t[0])">
                {{ t[1].emoji }} {{ t[1].label }}
              </button>
            }
          </div>
        </div>
        <div class="form-grid">
          <div class="field full">
            <label for="title">Título</label>
            <input id="title" class="input" formControlName="title" />
          </div>
          <div class="field full">
            <label for="body">Texto</label>
            <textarea id="body" class="input" formControlName="body" rows="5"></textarea>
          </div>
          @if (form.controls.type.value === 'VIDEO') {
            <div class="field full">
              <label for="videoUrl">Enlace del video (YouTube)</label>
              <input id="videoUrl" class="input" formControlName="videoUrl" placeholder="https://www.youtube.com/watch?v=…" />
            </div>
          }
          <div class="field full">
            <span class="label">Imagen {{ form.controls.type.value === 'MEME' ? '(obligatoria para memes)' : '(opcional)' }}</span>
            <app-image-upload purpose="content" [(value)]="media" (uploaded)="thumb.set($event?.thumbUrl ?? null)" />
          </div>
          <div class="field full">
            <label for="tags">Etiquetas</label>
            <input id="tags" class="input" formControlName="tags" placeholder="humor, planes, cultura" />
            <span class="hint">Sepáralas con comas.</span>
          </div>
        </div>
        @if (error()) {
          <p class="error" style="margin-top:1rem">{{ error() }}</p>
        }
        <div class="form-actions">
          <a class="btn btn-ghost" routerLink="/parche">Cancelar</a>
          <button class="btn btn-primary" type="submit" [disabled]="form.invalid || saving()">Publicar</button>
        </div>
      </form>
    </main>
  `,
})
export class ContentFormPage {
  private readonly api = inject(ParcheApi);
  private readonly router = inject(Router);
  private readonly toast = inject(ToastService);

  protected readonly types = Object.entries(CONTENT_TYPES) as [ContentType, (typeof CONTENT_TYPES)[ContentType]][];
  protected readonly media = signal<string | null>(null);
  protected readonly thumb = signal<string | null>(null);
  protected readonly saving = signal(false);
  protected readonly error = signal('');

  protected readonly form = inject(FormBuilder).nonNullable.group({
    type: ['HISTORIA' as ContentType],
    title: ['', [Validators.required, Validators.minLength(3)]],
    body: [''],
    videoUrl: [''],
    tags: [''],
  });

  protected submit(): void {
    const v = this.form.getRawValue();
    this.saving.set(true);
    this.error.set('');
    this.api
      .createContent({
        type: v.type,
        title: v.title,
        body: v.body || undefined,
        videoUrl: v.type === 'VIDEO' ? v.videoUrl || null : null,
        mediaUrl: this.media(),
        thumbUrl: this.thumb(),
        tags: v.tags.split(',').map((t) => t.trim()).filter(Boolean),
      })
      .subscribe({
        next: () => {
          this.toast.success('Contenido publicado');
          this.router.navigateByUrl('/parche');
        },
        error: (err: ApiError) => {
          this.saving.set(false);
          this.error.set(err.message);
        },
      });
  }
}
