import { HttpParams } from '@angular/common/http';

/** Convierte un objeto de filtros en HttpParams, omitiendo valores vacíos. */
export function toParams(filters: object): HttpParams {
  let params = new HttpParams();
  for (const [key, value] of Object.entries(filters)) {
    if (value === undefined || value === null || value === '') continue;
    params = params.set(key, String(value));
  }
  return params;
}
