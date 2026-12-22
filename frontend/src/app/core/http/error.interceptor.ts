import { HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { catchError, throwError } from 'rxjs';
import { AuthService } from '../auth/auth.service';
import { ToastService } from '../notifications/toast.service';
import { ApiError, SILENT_ERRORS } from './api-error';

/**
 * Manejo centralizado de errores HTTP:
 * - Normaliza a ApiError (los componentes siempre reciben el mismo tipo).
 * - 401 con sesión → la sesión expiró: cierra sesión y lleva al login.
 * - Resto → toast con el mensaje del backend (salvo peticiones marcadas como SILENT_ERRORS).
 */
export const errorInterceptor: HttpInterceptorFn = (req, next) => {
  const auth = inject(AuthService);
  const toast = inject(ToastService);
  const router = inject(Router);

  return next(req).pipe(
    catchError((err: unknown) => {
      const apiError = ApiError.from(err);

      if (apiError.status === 401 && auth.isLoggedIn()) {
        auth.logout();
        toast.error('Tu sesión expiró, inicia sesión de nuevo');
        router.navigate(['/login'], { queryParams: { redirect: router.url } });
      } else if (!req.context.get(SILENT_ERRORS)) {
        toast.error(apiError.message);
      }

      return throwError(() => apiError);
    }),
  );
};
