import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { PLACE_CATEGORIES } from '../../core/catalogs';
import { ApiError } from '../../core/http/api-error';
import { GeoPoint, PlaceCategory } from '../../core/models';
import { ToastService } from '../../core/notifications/toast.service';
import { ParcheApi } from '../../core/services/parche.api';
import { ImageUpload } from '../../shared/image-upload';
import { MapView } from '../../shared/map-view';

/** Alta de sitio turístico (editores de Parche / super admin). */
@Component({
  selector: 'app-place-form-page',
  imports: [ReactiveFormsModule, RouterLink, ImageUpload, MapView],
  template: `
    <main class="page container" style="max-width:980px">
      <a class="small muted" routerLink="/parche/sitios">← Sitios</a>
      <h1 class="section-title" style="margin-top:.75rem">Nuevo sitio turístico</h1>

      <form class="panel" [formGroup]="form" (ngSubmit)="submit()">
        <div class="form-grid">
          <div class="field">
            <label for="name">Nombre del sitio</label>
            <input id="name" class="input" formControlName="name" />
            @if (errors()['name']; as e) {
              <span class="error">{{ e }}</span>
            }
          </div>
          <div class="field">
            <label for="category">Categoría</label>
            <select id="category" class="input" formControlName="category">
              @for (c of categories; track c[0]) {
                <option [value]="c[0]">{{ c[1].emoji }} {{ c[1].label }}</option>
              }
            </select>
          </div>
          <div class="field">
            <label for="address">Dirección o referencia</label>
            <input id="address" class="input" formControlName="address" />
          </div>
          <div class="field">
            <label for="municipality">Municipio</label>
            <input id="municipality" class="input" formControlName="municipality" />
          </div>
          <div class="field full">
            <label for="description">Descripción</label>
            <textarea id="description" class="input" formControlName="description" rows="4"
              placeholder="¿Por qué vale la pena visitarlo? Horarios, costos, recomendaciones…"></textarea>
          </div>
          <div class="field full">
            <span class="label">Ubicación</span>
            <span class="hint">Haz clic en el mapa para ubicar el sitio.</span>
            <app-map-view [picker]="true" [(picked)]="location" height="340px" />
          </div>
          <div class="field full">
            <span class="label">Foto de portada</span>
            <app-image-upload purpose="place-cover" [(value)]="cover" [minHeight]="180" />
          </div>
        </div>
        <div class="form-actions">
          <a class="btn btn-ghost" routerLink="/parche/sitios">Cancelar</a>
          <button class="btn btn-primary" type="submit" [disabled]="form.invalid || !location() || saving()">Guardar sitio</button>
        </div>
      </form>
    </main>
  `,
})
export class PlaceFormPage {
  private readonly api = inject(ParcheApi);
  private readonly router = inject(Router);
  private readonly toast = inject(ToastService);

  protected readonly categories = Object.entries(PLACE_CATEGORIES) as [PlaceCategory, (typeof PLACE_CATEGORIES)[PlaceCategory]][];
  protected readonly location = signal<GeoPoint | null>(null);
  protected readonly cover = signal<string | null>(null);
  protected readonly saving = signal(false);
  protected readonly errors = signal<Record<string, string>>({});

  protected readonly form = inject(FormBuilder).nonNullable.group({
    name: ['', [Validators.required, Validators.minLength(3)]],
    category: ['CULTURA' as PlaceCategory],
    address: [''],
    municipality: ['Pereira'],
    description: [''],
  });

  protected submit(): void {
    const location = this.location();
    if (this.form.invalid || !location) return;
    const v = this.form.getRawValue();
    this.saving.set(true);
    this.api
      .createPlace({ ...v, address: v.address || undefined, location, coverUrl: this.cover() })
      .subscribe({
        next: (place) => {
          this.toast.success('Sitio turístico creado');
          this.router.navigate(['/parche/sitios', place.id]);
        },
        error: (err: ApiError) => {
          this.saving.set(false);
          this.errors.set(err.fieldErrors());
        },
      });
  }
}
