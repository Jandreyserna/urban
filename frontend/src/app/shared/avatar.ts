import { Component, computed, input } from '@angular/core';
import { initials } from '../core/dates';

/** Avatar circular: foto si existe, si no las iniciales sobre el degradado de la marca. */
@Component({
  selector: 'app-avatar',
  template: `
    <span class="avatar" [style.--size.px]="size()" [title]="name()">
      @if (url()) {
        <img [src]="url()" [alt]="name()" />
      } @else {
        {{ letters() }}
      }
    </span>
  `,
  styles: [':host { display: inline-flex; }'],
})
export class Avatar {
  readonly name = input<string>('');
  readonly url = input<string | null | undefined>(null);
  readonly size = input(40);
  protected readonly letters = computed(() => initials(this.name()));
}
