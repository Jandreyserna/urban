import { Component, inject, input, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../core/auth/auth.service';
import { ToastService } from '../../core/notifications/toast.service';
import { AuthShell } from './auth-shell';

@Component({
  selector: 'app-login-page',
  imports: [ReactiveFormsModule, RouterLink, AuthShell],
  template: `
    <app-auth-shell heading="¡Bienvenido de nuevo!" subheading="Ingresa para publicar, comentar y crear eventos.">
      <form class="stack" [formGroup]="form" (ngSubmit)="submit()">
        <div class="field">
          <label for="email">Correo</label>
          <input id="email" class="input" type="email" formControlName="email" autocomplete="email" placeholder="tu@correo.com" />
        </div>
        <div class="field">
          <label for="password">Contraseña</label>
          <input id="password" class="input" type="password" formControlName="password" autocomplete="current-password" />
        </div>
        <button class="btn btn-primary btn-block" type="submit" [disabled]="form.invalid || loading()">
          @if (loading()) {
            <span class="spinner"></span>
          }
          Ingresar
        </button>
        <p class="small muted" style="text-align:center;margin:0">
          ¿No tienes cuenta? <a routerLink="/registro" [queryParams]="{ redirect: redirect() }" style="color:var(--brand);font-weight:600">Créala gratis</a>
        </p>
      </form>
    </app-auth-shell>
  `,
})
export class LoginPage {
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);
  private readonly toast = inject(ToastService);

  /** ?redirect=/ruta (enlazado automáticamente por withComponentInputBinding) */
  readonly redirect = input<string>('/');
  protected readonly loading = signal(false);

  protected readonly form = inject(FormBuilder).nonNullable.group({
    email: ['', [Validators.required, Validators.email]],
    password: ['', Validators.required],
  });

  protected submit(): void {
    if (this.form.invalid) return;
    const { email, password } = this.form.getRawValue();
    this.loading.set(true);
    this.auth.login(email, password).subscribe({
      next: (session) => {
        this.toast.success(`¡Hola, ${session.user.name.split(' ')[0]}!`);
        this.router.navigateByUrl(this.redirect() || '/');
      },
      error: () => this.loading.set(false),
    });
  }
}
