import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { EVENT_CATEGORIES } from '../../core/catalogs';
import { addDays, toDateTimeLocal } from '../../core/dates';
import { ApiError } from '../../core/http/api-error';
import { EventCategory, GeoPoint } from '../../core/models';
import { ToastService } from '../../core/notifications/toast.service';
import { ParcheApi } from '../../core/services/parche.api';
import { ImageUpload } from '../../shared/image-upload';
import { MapView } from '../../shared/map-view';

@Component({
  selector: 'app-event-form-page',
  imports: [ReactiveFormsModule, RouterLink, ImageUpload, MapView],
  template: `
    <main class="page container" style="max-width:980px">
      <a class="small muted" routerLink="/parche/eventos">← Eventos</a>
      <h1 class="section-title" style="margin-top:.75rem">Crea un parche</h1>
      <p class="muted">Cualquier persona de la comunidad puede organizar un evento. Ubícalo en el mapa para que la gente llegue.</p>

      <form class="panel" [formGroup]="form" (ngSubmit)="submit()">
        <div class="form-grid">
          <div class="field full">
            <label for="title">Nombre del evento</label>
            <input id="title" class="input" formControlName="title" placeholder="Ej: Tarde de juegos de mesa en el parque" />
            @if (errors()['title']; as e) {
              <span class="error">{{ e }}</span>
            }
          </div>
          <div class="field">
            <label for="category">Tipo de evento</label>
            <select id="category" class="input" formControlName="category">
              @for (c of categories; track c[0]) {
                <option [value]="c[0]">{{ c[1].emoji }} {{ c[1].label }}</option>
              }
            </select>
          </div>
          <div class="field">
            <label for="address">Dirección o referencia</label>
            <input id="address" class="input" formControlName="address" placeholder="Ej: Parque El Lago, frente a la fuente" />
          </div>
          <div class="field">
            <label for="startsAt">Empieza</label>
            <input id="startsAt" class="input" type="datetime-local" formControlName="startsAt" />
          </div>
          <div class="field">
            <label for="endsAt">Termina (opcional)</label>
            <input id="endsAt" class="input" type="datetime-local" formControlName="endsAt" />
          </div>
          <div class="field full">
            <label for="description">Descripción</label>
            <textarea id="description" class="input" formControlName="description" rows="4"
              placeholder="¿Qué van a hacer? ¿Qué hay que llevar? ¿Tiene costo?"></textarea>
          </div>
          <div class="field full">
            <span class="label">Ubicación en el mapa</span>
            <span class="hint">Haz clic en el mapa para marcar el lugar exacto.</span>
            <app-map-view [picker]="true" [(picked)]="location" height="340px" [zoom]="14" />
            @if (location(); as l) {
              <span class="hint">📍 {{ l.lat }}, {{ l.lng }}</span>
            } @else {
              <span class="error">Aún no has marcado la ubicación.</span>
            }
          </div>
          <div class="field full">
            <span class="label">Imagen del evento</span>
            <app-image-upload purpose="event-cover" label="Sube un afiche o una foto" [(value)]="cover" />
          </div>
        </div>
        <div class="form-actions">
          <a class="btn btn-ghost" routerLink="/parche/eventos">Cancelar</a>
          <button class="btn btn-primary" type="submit" [disabled]="form.invalid || !location() || saving()">
            @if (saving()) {
              <span class="spinner"></span>
            }
            Publicar evento
          </button>
        </div>
      </form>
    </main>
  `,
})
export class EventFormPage {
  private readonly api = inject(ParcheApi);
  private readonly router = inject(Router);
  private readonly toast = inject(ToastService);

  protected readonly categories = Object.entries(EVENT_CATEGORIES) as [EventCategory, (typeof EVENT_CATEGORIES)[EventCategory]][];
  protected readonly location = signal<GeoPoint | null>(null);
  protected readonly cover = signal<string | null>(null);
  protected readonly saving = signal(false);
  protected readonly errors = signal<Record<string, string>>({});

  protected readonly form = inject(FormBuilder).nonNullable.group({
    title: ['', [Validators.required, Validators.minLength(5)]],
    category: ['COMUNIDAD' as EventCategory, Validators.required],
    address: [''],
    startsAt: [toDateTimeLocal(this.defaultStart()), Validators.required],
    endsAt: [''],
    description: [''],
  });

  protected submit(): void {
    const location = this.location();
    if (this.form.invalid || !location) return;
    const v = this.form.getRawValue();
    this.saving.set(true);
    this.errors.set({});
    this.api
      .createEvent({
        title: v.title,
        category: v.category,
        description: v.description,
        address: v.address || undefined,
        startsAt: new Date(v.startsAt).toISOString(),
        endsAt: v.endsAt ? new Date(v.endsAt).toISOString() : undefined,
        location,
        coverUrl: this.cover(),
      })
      .subscribe({
        next: (event) => {
          this.toast.success('¡Evento publicado! Ya aparece en el mapa');
          this.router.navigate(['/parche/eventos', event.id]);
        },
        error: (err: ApiError) => {
          this.saving.set(false);
          this.errors.set(err.fieldErrors());
        },
      });
  }

  private defaultStart(): Date {
    const d = addDays(new Date(), 1);
    d.setHours(18, 0, 0, 0);
    return d;
  }
}
