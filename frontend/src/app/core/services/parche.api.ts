import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { API } from '../api.config';
import {
  ContentType,
  EntertainmentContent,
  EventCategory,
  GeoPoint,
  MapData,
  Paged,
  ParcheEvent,
  Place,
  PlaceCategory,
  Profile,
  ProfilePage,
  WallPost,
  WallTarget,
} from '../models';
import { toParams } from './params';

export interface PlaceInput {
  name: string;
  description: string;
  category: PlaceCategory;
  address?: string;
  municipality?: string;
  location: GeoPoint;
  coverUrl?: string | null;
}

export interface EventInput {
  title: string;
  description: string;
  category: EventCategory;
  startsAt: string;
  endsAt?: string;
  address?: string;
  location: GeoPoint;
  coverUrl?: string | null;
}

export interface WallPostInput {
  photoUrl?: string | null;
  thumbUrl?: string | null;
  comment?: string;
  rating: number;
}

export interface ContentInput {
  title: string;
  body?: string;
  type: ContentType;
  mediaUrl?: string | null;
  thumbUrl?: string | null;
  videoUrl?: string | null;
  tags?: string[];
}

/** Cliente del parche-service (Parche Pereirano). */
@Injectable({ providedIn: 'root' })
export class ParcheApi {
  private readonly http = inject(HttpClient);
  private readonly base = API.parche;

  map(): Observable<MapData> {
    return this.http.get<MapData>(`${this.base}/map`);
  }

  // ----- Sitios turísticos -----
  places(filters: { category?: PlaceCategory; q?: string; page?: number; limit?: number } = {}): Observable<Paged<Place>> {
    return this.http.get<Paged<Place>>(`${this.base}/places`, { params: toParams(filters) });
  }
  place(id: string): Observable<Place> {
    return this.http.get<Place>(`${this.base}/places/${id}`);
  }
  createPlace(input: PlaceInput): Observable<Place> {
    return this.http.post<Place>(`${this.base}/places`, input);
  }

  // ----- Eventos -----
  events(
    filters: { when?: 'upcoming' | 'past' | 'all'; category?: EventCategory; page?: number; limit?: number } = {},
  ): Observable<Paged<ParcheEvent>> {
    return this.http.get<Paged<ParcheEvent>>(`${this.base}/events`, { params: toParams(filters) });
  }
  event(id: string): Observable<ParcheEvent> {
    return this.http.get<ParcheEvent>(`${this.base}/events/${id}`);
  }
  createEvent(input: EventInput): Observable<ParcheEvent> {
    return this.http.post<ParcheEvent>(`${this.base}/events`, input);
  }
  deleteEvent(id: string): Observable<void> {
    return this.http.delete<void>(`${this.base}/events/${id}`);
  }

  // ----- Muros -----
  wall(target: WallTarget, id: string, page = 1): Observable<Paged<WallPost>> {
    return this.http.get<Paged<WallPost>>(`${this.base}/${target}/${id}/wall`, { params: toParams({ page, limit: 20 }) });
  }
  publishOnWall(target: WallTarget, id: string, input: WallPostInput): Observable<WallPost> {
    return this.http.post<WallPost>(`${this.base}/${target}/${id}/wall`, input);
  }
  deletePost(postId: string): Observable<void> {
    return this.http.delete<void>(`${this.base}/wall/${postId}`);
  }

  // ----- Perfiles -----
  myProfile(): Observable<ProfilePage> {
    return this.http.get<ProfilePage>(`${this.base}/profiles/me`);
  }
  profile(userId: string): Observable<ProfilePage> {
    return this.http.get<ProfilePage>(`${this.base}/profiles/${userId}`);
  }
  updateMyProfile(input: Partial<Profile>): Observable<ProfilePage> {
    return this.http.put<ProfilePage>(`${this.base}/profiles/me`, input);
  }

  // ----- Entretenimiento -----
  contents(filters: { type?: ContentType; page?: number; limit?: number } = {}): Observable<Paged<EntertainmentContent>> {
    return this.http.get<Paged<EntertainmentContent>>(`${this.base}/contents`, { params: toParams(filters) });
  }
  createContent(input: ContentInput): Observable<EntertainmentContent> {
    return this.http.post<EntertainmentContent>(`${this.base}/contents`, input);
  }
  deleteContent(id: string): Observable<void> {
    return this.http.delete<void>(`${this.base}/contents/${id}`);
  }
}
