import { Component, computed, input, model } from '@angular/core';

/**
 * Calificación 1–5.
 * - Solo lectura: <app-stars [value]="4.5" />
 * - Editable:     <app-stars editable [(value)]="rating" />
 */
@Component({
  selector: 'app-stars',
  template: `
    <span class="stars" [attr.aria-label]="'Calificación ' + value() + ' de 5'">
      @for (star of stars; track star) {
        @if (editable()) {
          <button type="button" [class.off]="star > value()" (click)="value.set(star)" [attr.aria-label]="star + ' estrellas'">★</button>
        } @else {
          <span [class.off]="star > rounded()">★</span>
        }
      }
    </span>
  `,
})
export class StarRating {
  readonly value = model(0);
  readonly editable = input(false);
  protected readonly stars = [1, 2, 3, 4, 5];
  protected readonly rounded = computed(() => Math.round(this.value()));
}
