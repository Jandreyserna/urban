import { HttpClient, HttpContext } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable, filter, map, switchMap, take, timeout, timer } from 'rxjs';
import { API } from '../api.config';
import { ApiError, SILENT_ERRORS } from '../http/api-error';
import { MediaAsset, MediaPurpose } from '../models';

/**
 * Cliente del media-service. Refleja el patrón Worker del backend:
 *   1) send()           → POST /upload  → 202 { status: PENDING }
 *   2) waitUntilReady() → polling GET /:id hasta READY o FAILED
 */
@Injectable({ providedIn: 'root' })
export class MediaApi {
  private readonly http = inject(HttpClient);

  send(file: File, purpose: MediaPurpose): Observable<MediaAsset> {
    const form = new FormData();
    form.append('purpose', purpose);
    form.append('file', file);
    return this.http.post<MediaAsset>(`${API.media}/upload`, form);
  }

  waitUntilReady(id: string, intervalMs = 700): Observable<MediaAsset> {
    const silent = new HttpContext().set(SILENT_ERRORS, true);
    return timer(0, intervalMs).pipe(
      switchMap(() => this.http.get<MediaAsset>(`${API.media}/${id}`, { context: silent })),
      filter((asset) => asset.status === 'READY' || asset.status === 'FAILED'),
      take(1),
      timeout(60_000),
      map((asset) => {
        if (asset.status === 'FAILED') {
          throw new ApiError(422, 'MEDIA_FAILED', asset.error ?? 'No se pudo procesar la imagen');
        }
        return asset;
      }),
    );
  }
}
