import { Component, inject, input, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../core/auth/auth.service';
import { ApiError } from '../../core/http/api-error';
import { ToastService } from '../../core/notifications/toast.service';
import { AuthShell } from './auth-shell';

@Component({
  selector: 'app-register-page',
  imports: [ReactiveFormsModule, RouterLink, AuthShell],
  template: `
    <app-auth-shell heading="Únete al parche" subheading="Crea tu perfil, comparte instantáneas de los lugares que visitas y organiza eventos.">
      <form class="stack" [formGroup]="form" (ngSubmit)="submit()">
        <div class="field">
          <label for="name">Nombre</label>
          <input id="name" class="input" formControlName="name" autocomplete="name" placeholder="¿Cómo te llamas?" />
          @if (errors()['name']; as e) {
            <span class="error">{{ e }}</span>
          }
        </div>
        <div class="field">
          <label for="email">Correo</label>
          <input id="email" class="input" type="email" formControlName="email" autocomplete="email" />
          @if (errors()['email']; as e) {
            <span class="error">{{ e }}</span>
          }
        </div>
        <div class="field">
          <label for="password">Contraseña</label>
          <input id="password" class="input" type="password" formControlName="password" autocomplete="new-password" />
          <span class="hint">Mínimo 8 caracteres.</span>
          @if (errors()['password']; as e) {
            <span class="error">{{ e }}</span>
          }
        </div>
        <button class="btn btn-primary btn-block" type="submit" [disabled]="form.invalid || loading()">
          @if (loading()) {
            <span class="spinner"></span>
          }
          Crear mi cuenta
        </button>
        <p class="small muted" style="text-align:center;margin:0">
          ¿Ya tienes cuenta? <a routerLink="/login" style="color:var(--brand);font-weight:600">Ingresa</a>
        </p>
      </form>
    </app-auth-shell>
  `,
})
export class RegisterPage {
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);
  private readonly toast = inject(ToastService);

  readonly redirect = input<string>('/parche/perfil');
  protected readonly loading = signal(false);
  protected readonly errors = signal<Record<string, string>>({});

  protected readonly form = inject(FormBuilder).nonNullable.group({
    name: ['', [Validators.required, Validators.minLength(2)]],
    email: ['', [Validators.required, Validators.email]],
    password: ['', [Validators.required, Validators.minLength(8)]],
  });

  protected submit(): void {
    if (this.form.invalid) return;
    const { name, email, password } = this.form.getRawValue();
    this.loading.set(true);
    this.errors.set({});
    this.auth.register(name, email, password).subscribe({
      next: () => {
        this.toast.success('¡Cuenta creada! Bienvenido a Parche Pereirano');
        this.router.navigateByUrl(this.redirect() || '/parche/perfil');
      },
      error: (err: ApiError) => {
        this.loading.set(false);
        this.errors.set(err.fieldErrors());
      },
    });
  }
}
