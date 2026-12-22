import { Component, inject } from '@angular/core';
import { ToastService } from '../core/notifications/toast.service';

@Component({
  selector: 'app-toast-container',
  template: `
    <div class="toasts" aria-live="polite">
      @for (toast of toasts.toasts(); track toast.id) {
        <div class="toast" [class]="toast.kind" role="status">
          <span>{{ icons[toast.kind] }}</span>
          <span>{{ toast.message }}</span>
          <button type="button" (click)="toasts.dismiss(toast.id)" aria-label="Cerrar">×</button>
        </div>
      }
    </div>
  `,
})
export class ToastContainer {
  protected readonly toasts = inject(ToastService);
  protected readonly icons = { info: 'ℹ️', success: '✅', error: '⚠️' };
}
