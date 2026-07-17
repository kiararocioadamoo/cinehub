import { Routes } from '@angular/router';
import { authGuard } from './core/auth/auth.guard';
import { MainLayoutComponent } from './layout/main-layout/main-layout.component';

export const routes: Routes = [
  {
    path: 'login',
    loadComponent: () =>
      import('./features/auth/pages/login/login.component').then((m) => m.LoginComponent),
  },
  {
    path: '',
    component: MainLayoutComponent,
    canActivate: [authGuard],
    children: [
      { path: '', redirectTo: 'search', pathMatch: 'full' },
      {
        path: 'search',
        loadComponent: () =>
          import('./features/catalog/pages/search/search.component').then(
            (m) => m.SearchComponent,
          ),
      },
      {
        path: 'catalog/:tmdbId',
        loadComponent: () =>
          import('./features/catalog/pages/movie-detail/movie-detail.component').then(
            (m) => m.MovieDetailComponent,
          ),
      },
      {
        path: 'watchlist',
        loadComponent: () =>
          import('./features/watchlist/pages/watchlist-page/watchlist-page.component').then(
            (m) => m.WatchlistPageComponent,
          ),
      },
      {
        path: 'watched',
        loadComponent: () =>
          import('./features/watched/pages/watched-list/watched-list.component').then(
            (m) => m.WatchedPageComponent,
          ),
      },
      {
        path: 'avatar',
        loadComponent: () =>
          import('./features/auth/pages/avatar-picker/avatar-picker.component').then(
            (m) => m.AvatarPickerComponent,
          ),
      },
    ],
  },
  { path: '**', redirectTo: '' },
];
