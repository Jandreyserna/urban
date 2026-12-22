import { Component, DestroyRef, inject, input, model, output, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { switchMap, tap } from 'rxjs';
import { ApiError } from '../core/http/api-error';
import { MediaAsset, MediaPurpose } from '../core/models';
import { ToastService } from '../core/notifications/toast.service';
import { MediaApi } from '../core/services/media.api';

type UploadState = 'idle' | 'uploading' | 'processing';

/**
 * Selector de imagen que sube el archivo al media-service y espera a que el worker
 * lo procese. Muestra los dos estados del patrón Worker: "Subiendo" y "Procesando".
 * Uso: <app-image-upload purpose="news-cover" [(value)]="coverUrl" (uploaded)="onAsset($event)" />
 */
@Component({
  selector: 'app-image-upload',
  template: `
    <div class="uploader" [style.min-height.px]="minHeight()">
      @if (value(); as url) {
        <img class="preview" [src]="url" alt="Vista previa" [style.max-height.px]="minHeight() + 130" />
        <div class="uploader-actions">
          <label class="btn btn-light btn-sm">
            Cambiar
            <input type="file" accept="image/jpeg,image/png,image/webp,image/gif" hidden (change)="onFile($event)" />
          </label>
          <button type="button" class="btn btn-light btn-sm" (click)="clear()">Quitar</button>
        </div>
      } @else {
        <label class="uploader-empty">
          <span class="icon">📷</span>
          <strong>{{ label() }}</strong>
          <span class="small">JPG, PNG, WEBP o GIF · máx. 8 MB</span>
          <input type="file" accept="image/jpeg,image/png,image/webp,image/gif" hidden (change)="onFile($event)" />
        </label>
      }

      @if (state() !== 'idle') {
        <div class="uploader-status">
          <span class="spinner"></span>
          {{ state() === 'uploading' ? 'Subiendo imagen…' : 'Optimizando imagen…' }}
          <span class="small muted">{{ state() === 'processing' ? 'Un worker la está procesando en segundo plano' : '' }}</span>
        </div>
      }
    </div>
  `,
})
export class ImageUpload {
  private readonly media = inject(MediaApi);
  private readonly toast = inject(ToastService);
  private readonly destroyRef = inject(DestroyRef);

  readonly label = input('Sube una imagen');
  readonly purpose = input<MediaPurpose>('general');
  readonly minHeight = input(150);
  readonly value = model<string | null>(null);
  readonly uploaded = output<MediaAsset | null>();

  protected readonly state = signal<UploadState>('idle');

  protected onFile(event: Event): void {
    const inputEl = event.target as HTMLInputElement;
    const file = inputEl.files?.[0];
    inputEl.value = '';
    if (!file) return;

    if (file.size > 8 * 1024 * 1024) {
      this.toast.error('La imagen supera el tamaño máximo de 8 MB');
      return;
    }

    this.state.set('uploading');
    this.media
      .send(file, this.purpose())
      .pipe(
        tap(() => this.state.set('processing')),
        switchMap((asset) => this.media.waitUntilReady(asset.id)),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe({
        next: (asset) => {
          this.state.set('idle');
          this.value.set(asset.url);
          this.uploaded.emit(asset);
        },
        error: (err: unknown) => {
          this.state.set('idle');
          const error = ApiError.from(err);
          if (error.code === 'MEDIA_FAILED' || error.name === 'TimeoutError') this.toast.error(error.message);
        },
      });
  }

  protected clear(): void {
    this.value.set(null);
    this.uploaded.emit(null);
  }
}
