/** Contratos de la API (espejo de los read models del backend). */

export type Role = 'SUPER_ADMIN' | 'EDITOR_URBANO' | 'EDITOR_PARCHE' | 'USER';
export type UserStatus = 'ACTIVE' | 'INACTIVE';

export interface User {
  id: string;
  name: string;
  email: string;
  roles: Role[];
  status: UserStatus;
  createdAt: string;
}

export interface Session {
  token: string;
  expiresAt: string;
  user: User;
}

export interface Paged<T> {
  items: T[];
  total: number;
  page: number;
  limit: number;
}

// ---------- El Urbano ----------

export interface Category {
  id: number;
  name: string;
  slug: string;
  color: string;
  emoji: string | null;
  publishedCount?: number;
}

export type NewsStatus = 'DRAFT' | 'PUBLISHED';

export interface News {
  id: string;
  slug: string;
  title: string;
  summary: string;
  body?: string;
  coverImageUrl: string | null;
  status: NewsStatus;
  featured: boolean;
  views: number;
  author: { id: string; name: string };
  category: Category;
  publishedAt: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface NewsInput {
  title: string;
  summary: string;
  body: string;
  categoryId: number;
  coverImageUrl?: string | null;
  featured?: boolean;
  status?: NewsStatus;
}

export interface NewsFilters {
  date?: string;
  from?: string;
  to?: string;
  category?: string;
  q?: string;
  featured?: boolean;
  page?: number;
  limit?: number;
}

// ---------- Parche Pereirano ----------

export type PlaceCategory =
  | 'NATURALEZA'
  | 'GASTRONOMIA'
  | 'CULTURA'
  | 'AVENTURA'
  | 'PARQUE'
  | 'MIRADOR'
  | 'TERMALES'
  | 'RUMBA';

export type EventCategory = 'MUSICA' | 'CULTURA' | 'DEPORTE' | 'GASTRONOMIA' | 'FERIA' | 'RUMBA' | 'COMUNIDAD' | 'OTRO';

export type ContentType = 'HISTORIA' | 'MEME' | 'VIDEO' | 'PLAN';

export type WallTarget = 'places' | 'events';

export interface GeoPoint {
  lat: number;
  lng: number;
}

export interface Stats {
  ratingAvg: number;
  ratingCount: number;
  postsCount: number;
}

export interface PersonRef {
  id: string;
  name: string;
  avatarUrl?: string | null;
}

export interface Place {
  id: string;
  name: string;
  slug: string;
  description: string;
  category: PlaceCategory;
  address?: string;
  municipality?: string;
  location: GeoPoint;
  coverUrl?: string | null;
  stats: Stats;
  createdBy?: PersonRef;
  createdAt: string;
}

export interface ParcheEvent {
  id: string;
  title: string;
  description: string;
  category: EventCategory;
  startsAt: string;
  endsAt: string;
  address?: string | null;
  location: GeoPoint;
  coverUrl?: string | null;
  organizer: PersonRef;
  official: boolean;
  stats: Stats;
  createdAt: string;
}

export interface WallPost {
  id: string;
  target: { type: 'PLACE' | 'EVENT'; id: string; name: string };
  author: PersonRef;
  photoUrl?: string | null;
  thumbUrl?: string | null;
  comment: string;
  rating: number;
  createdAt: string;
}

export interface Profile {
  userId: string;
  displayName: string;
  bio: string;
  avatarUrl?: string | null;
  coverUrl?: string | null;
  city: string;
  memberSince?: string;
}

export interface ProfilePage {
  profile: Profile;
  stats: { postsCount: number; placesVisited: number; eventsAttended: number; eventsCreated: number };
  posts: WallPost[];
  events: ParcheEvent[];
}

export interface EntertainmentContent {
  id: string;
  title: string;
  body: string;
  type: ContentType;
  mediaUrl?: string | null;
  thumbUrl?: string | null;
  videoUrl?: string | null;
  tags: string[];
  author: PersonRef;
  createdAt: string;
}

export interface MapData {
  places: Place[];
  events: ParcheEvent[];
}

// ---------- Medios ----------

export type MediaStatus = 'PENDING' | 'PROCESSING' | 'READY' | 'FAILED';
export type MediaPurpose =
  | 'general'
  | 'news-cover'
  | 'wall-photo'
  | 'avatar'
  | 'profile-cover'
  | 'place-cover'
  | 'event-cover'
  | 'content';

export interface MediaAsset {
  id: string;
  status: MediaStatus;
  url: string | null;
  thumbUrl: string | null;
  width: number | null;
  height: number | null;
  error: string | null;
}
