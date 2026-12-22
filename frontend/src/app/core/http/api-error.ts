import { HttpContextToken, HttpErrorResponse } from '@angular/common/http';

export interface FieldError {
  field: string;
  message: string;
}

/**
 * Patrón de errores en el frontend: todo error HTTP se normaliza a ApiError,
 * que respeta el contrato del backend { error: { code, message, details, requestId } }.
 */
export class ApiError extends Error {
  constructor(
    readonly status: number,
    readonly code: string,
    message: string,
    readonly details: FieldError[] = [],
    readonly requestId?: string,
  ) {
    super(message);
    this.name = 'ApiError';
  }

  static from(err: unknown): ApiError {
    if (err instanceof ApiError) return err;
    if (err instanceof HttpErrorResponse) {
      const body = err.error?.error;
      if (body?.message) return new ApiError(err.status, body.code, body.message, body.details ?? [], body.requestId);
      if (err.status === 0) {
        return new ApiError(0, 'NETWORK_ERROR', 'No hay conexión con el servidor. ¿Está corriendo el backend?');
      }
      return new ApiError(err.status, 'HTTP_ERROR', 'Ocurrió un error inesperado, intenta de nuevo');
    }
    return new ApiError(0, 'UNKNOWN', err instanceof Error ? err.message : 'Ocurrió un error inesperado');
  }

  /** { campo: mensaje } para mostrar junto a cada input del formulario. */
  fieldErrors(): Record<string, string> {
    return Object.fromEntries(this.details.map((d) => [d.field, d.message]));
  }
}

/** Marca una petición para que el interceptor NO muestre toast (el componente maneja el error). */
export const SILENT_ERRORS = new HttpContextToken<boolean>(() => false);
