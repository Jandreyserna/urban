import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { API } from '../api.config';
import { Category, News, NewsFilters, NewsInput, NewsStatus, Paged } from '../models';
import { toParams } from './params';

/** Cliente del news-service (El Urbano). */
@Injectable({ providedIn: 'root' })
export class NewsApi {
  private readonly http = inject(HttpClient);
  private readonly base = API.urbano;

  categories(): Observable<Category[]> {
    return this.http.get<Category[]>(`${this.base}/categories`);
  }

  list(filters: NewsFilters = {}): Observable<Paged<News>> {
    return this.http.get<Paged<News>>(`${this.base}/news`, { params: toParams(filters) });
  }

  bySlug(slug: string): Observable<News> {
    return this.http.get<News>(`${this.base}/news/${encodeURIComponent(slug)}`);
  }

  // ----- Panel editorial -----

  editorList(status?: NewsStatus, page = 1): Observable<Paged<News>> {
    let params = new HttpParams().set('page', page).set('limit', 50);
    if (status) params = params.set('status', status);
    return this.http.get<Paged<News>>(`${this.base}/editor/news`, { params });
  }

  editorGet(id: string): Observable<News> {
    return this.http.get<News>(`${this.base}/editor/news/${id}`);
  }

  create(input: NewsInput): Observable<News> {
    return this.http.post<News>(`${this.base}/editor/news`, input);
  }

  update(id: string, input: Partial<NewsInput>): Observable<News> {
    return this.http.put<News>(`${this.base}/editor/news/${id}`, input);
  }

  setStatus(id: string, status: NewsStatus): Observable<News> {
    return this.http.patch<News>(`${this.base}/editor/news/${id}/status`, { status });
  }

  remove(id: string): Observable<void> {
    return this.http.delete<void>(`${this.base}/editor/news/${id}`);
  }
}
