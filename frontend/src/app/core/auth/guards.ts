import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { ToastService } from '../notifications/toast.service';
import { Role } from '../models';
import { AuthService } from './auth.service';

/** Exige sesión iniciada; si no, redirige al login recordando a dónde quería ir. */
export const authGuard: CanActivateFn = (_route, state) => {
  const auth = inject(AuthService);
  if (auth.isLoggedIn()) return true;
  return inject(Router).createUrlTree(['/login'], { queryParams: { redirect: state.url } });
};

/** Exige al menos uno de los roles (SUPER_ADMIN siempre pasa). */
export function roleGuard(...roles: Role[]): CanActivateFn {
  return (_route, state) => {
    const auth = inject(AuthService);
    const router = inject(Router);
    if (!auth.isLoggedIn()) return router.createUrlTree(['/login'], { queryParams: { redirect: state.url } });
    if (auth.hasRole(...roles)) return true;
    inject(ToastService).error('No tienes permisos para entrar a esa sección');
    return router.createUrlTree(['/']);
  };
}
