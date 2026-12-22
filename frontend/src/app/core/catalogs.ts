import { ContentType, EventCategory, PlaceCategory, Role } from './models';

export interface CatalogItem {
  label: string;
  emoji: string;
  color: string;
}

export const PLACE_CATEGORIES: Record<PlaceCategory, CatalogItem> = {
  NATURALEZA: { label: 'Naturaleza', emoji: '🌿', color: '#1f9d55' },
  GASTRONOMIA: { label: 'Gastronomía', emoji: '🍽️', color: '#e8590c' },
  CULTURA: { label: 'Cultura', emoji: '🎭', color: '#5b4ba0' },
  AVENTURA: { label: 'Aventura', emoji: '🧗', color: '#0b7285' },
  PARQUE: { label: 'Parque', emoji: '🌳', color: '#2b8a3e' },
  MIRADOR: { label: 'Mirador', emoji: '🌄', color: '#d9480f' },
  TERMALES: { label: 'Termales', emoji: '♨️', color: '#c2255c' },
  RUMBA: { label: 'Rumba', emoji: '🪩', color: '#7048e8' },
};

export const EVENT_CATEGORIES: Record<EventCategory, CatalogItem> = {
  MUSICA: { label: 'Música', emoji: '🎶', color: '#7048e8' },
  CULTURA: { label: 'Cultura', emoji: '🎭', color: '#5b4ba0' },
  DEPORTE: { label: 'Deporte', emoji: '🏃', color: '#1f9d55' },
  GASTRONOMIA: { label: 'Gastronomía', emoji: '🍲', color: '#e8590c' },
  FERIA: { label: 'Feria', emoji: '🎡', color: '#e3262e' },
  RUMBA: { label: 'Rumba', emoji: '🪩', color: '#c2255c' },
  COMUNIDAD: { label: 'Comunidad', emoji: '🤝', color: '#0b7285' },
  OTRO: { label: 'Otro', emoji: '✨', color: '#868e96' },
};

export const CONTENT_TYPES: Record<ContentType, CatalogItem> = {
  HISTORIA: { label: 'Historia', emoji: '📖', color: '#5b4ba0' },
  MEME: { label: 'Meme', emoji: '😂', color: '#e8590c' },
  VIDEO: { label: 'Video', emoji: '🎬', color: '#e3262e' },
  PLAN: { label: 'Plan', emoji: '🗺️', color: '#1f9d55' },
};

export const ROLE_LABELS: Record<Role, string> = {
  SUPER_ADMIN: 'Super admin',
  EDITOR_URBANO: 'Editor El Urbano',
  EDITOR_PARCHE: 'Editor Parche',
  USER: 'Usuario',
};

export const entries = <K extends string, V>(record: Record<K, V>) => Object.entries(record) as [K, V][];
