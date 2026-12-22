import { Routes } from '@angular/router';
import { authGuard, roleGuard } from './core/auth/guards';
import { HomePage } from './features/home/home.page';
import { ParcheLayout } from './layout/parche-layout';
import { UrbanoLayout } from './layout/urbano-layout';

/**
 * Rutas de la plataforma. Cada página se carga de forma diferida (lazy) para que
 * quien solo lee noticias no descargue el código del mapa ni del panel editorial.
 */
export const routes: Routes = [
  { path: '', component: HomePage, title: 'El Urbano · Parche Pereirano' },
  { path: 'login', loadComponent: () => import('./features/auth/login.page').then((m) => m.LoginPage), title: 'Ingresar' },
  {
    path: 'registro',
    loadComponent: () => import('./features/auth/register.page').then((m) => m.RegisterPage),
    title: 'Crear cuenta',
  },

  // ───────────── El Urbano ─────────────
  {
    path: 'urbano',
    component: UrbanoLayout,
    children: [
      {
        path: '',
        loadComponent: () => import('./features/urbano/news-feed.page').then((m) => m.NewsFeedPage),
        title: 'El Urbano · Noticias',
      },
      {
        path: 'noticia/:slug',
        loadComponent: () => import('./features/urbano/news-detail.page').then((m) => m.NewsDetailPage),
        title: 'El Urbano · Noticia',
      },
      {
        path: 'editor',
        canActivate: [roleGuard('EDITOR_URBANO')],
        children: [
          {
            path: '',
            loadComponent: () => import('./features/urbano/editor/editor-news-list.page').then((m) => m.EditorNewsListPage),
            title: 'Panel editorial',
          },
          {
            path: 'nueva',
            loadComponent: () => import('./features/urbano/editor/editor-news-form.page').then((m) => m.EditorNewsFormPage),
            title: 'Nueva noticia',
          },
          {
            path: ':id',
            loadComponent: () => import('./features/urbano/editor/editor-news-form.page').then((m) => m.EditorNewsFormPage),
            title: 'Editar noticia',
          },
        ],
      },
    ],
  },

  // ───────────── Parche Pereirano ─────────────
  {
    path: 'parche',
    component: ParcheLayout,
    children: [
      {
        path: '',
        loadComponent: () => import('./features/parche/parche-home.page').then((m) => m.ParcheHomePage),
        title: 'Parche Pereirano',
      },
      {
        path: 'sitios',
        loadComponent: () => import('./features/parche/places-list.page').then((m) => m.PlacesListPage),
        title: 'Sitios turísticos · Parche Pereirano',
      },
      {
        path: 'sitios/nuevo',
        canActivate: [roleGuard('EDITOR_PARCHE')],
        loadComponent: () => import('./features/parche/place-form.page').then((m) => m.PlaceFormPage),
        title: 'Nuevo sitio turístico',
      },
      {
        path: 'sitios/:id',
        loadComponent: () => import('./features/parche/place-detail.page').then((m) => m.PlaceDetailPage),
        title: 'Sitio turístico · Parche Pereirano',
      },
      {
        path: 'eventos',
        loadComponent: () => import('./features/parche/events-list.page').then((m) => m.EventsListPage),
        title: 'Eventos · Parche Pereirano',
      },
      {
        path: 'eventos/nuevo',
        canActivate: [authGuard],
        loadComponent: () => import('./features/parche/event-form.page').then((m) => m.EventFormPage),
        title: 'Crear evento',
      },
      {
        path: 'eventos/:id',
        loadComponent: () => import('./features/parche/event-detail.page').then((m) => m.EventDetailPage),
        title: 'Evento · Parche Pereirano',
      },
      {
        path: 'contenido/nuevo',
        canActivate: [roleGuard('EDITOR_PARCHE')],
        loadComponent: () => import('./features/parche/content-form.page').then((m) => m.ContentFormPage),
        title: 'Publicar entretenimiento',
      },
      {
        path: 'perfil',
        canActivate: [authGuard],
        loadComponent: () => import('./features/parche/profile.page').then((m) => m.ProfilePage),
        title: 'Mi perfil · Parche Pereirano',
      },
      {
        path: 'perfil/:userId',
        loadComponent: () => import('./features/parche/profile.page').then((m) => m.ProfilePage),
        title: 'Perfil · Parche Pereirano',
      },
    ],
  },

  // ───────────── Administración ─────────────
  {
    path: 'admin/usuarios',
    canActivate: [roleGuard('SUPER_ADMIN')],
    loadComponent: () => import('./features/admin/users.page').then((m) => m.UsersPage),
    title: 'Gestión de usuarios',
  },

  { path: '**', redirectTo: '' },
];
