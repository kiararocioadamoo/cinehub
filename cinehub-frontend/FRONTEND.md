# CineHub Frontend — Guía de Construcción

## Stack

| Componente | Tecnología | Versión |
|---|---|---|
| Framework | Angular | 21.2.0 |
| Lenguaje | TypeScript | 5.9 |
| HTTP Client | `@angular/common/http` | standalone |
| Routing | `@angular/router` | lazy-loaded |
| Estilos | SCSS | variables CSS |
| Build | `@angular/build` | ESM2022 |

---

## Paleta de colores (oscura + azul)

```css
:root {
  --bg-primary:    #0d1117;
  --bg-secondary:  #161b22;
  --bg-card:       #1c2333;
  --bg-input:      #0d1117;
  --text-primary:  #e6edf3;
  --text-secondary:#8b949e;
  --text-muted:    #6e7681;
  --accent:        #58a6ff;
  --accent-hover:  #79c0ff;
  --accent-dim:    rgba(88, 166, 255, 0.15);
  --danger:        #f85149;
  --success:       #3fb950;
  --star:          #f0c040;
  --border:        #21262d;
  --radius:        8px;
  --shadow:        0 4px 16px rgba(0, 0, 0, 0.4);
}
```

---

## Estructura del proyecto

```
cinehub-frontend/src/app/
├── app.ts                          # Root component (inline template)
├── app.routes.ts                   # Routing con lazy loading
├── app.config.ts                   # Providers: router, httpClient, interceptor
│
├── core/
│   ├── auth/
│   │   ├── auth.service.ts         # Login, logout, token, signals
│   │   ├── auth.guard.ts           # CanActivateFn
│   │   └── auth.interceptor.ts     # Inyecta Bearer token
│   └── models/
│       ├── media.model.ts          # MediaType, WatchStatus
│       ├── user.model.ts           # LoginResponse
│       ├── interaction.model.ts    # InteractionResponse, requests
│       └── catalog.model.ts        # CatalogSearchResponse, CatalogItem
│
├── shared/
│   ├── components/
│   │   ├── star-rating/            # Estrellas interactivas (1-5, 0.5 step)
│   │   ├── movie-card/             # Poster + título + rating
│   │   └── loading-spinner/        # Spinner animado
│   └── pipes/
│       └── tmdb-image.pipe.ts      # Convierte posterPath → URL completa
│
├── features/
│   ├── auth/
│   │   └── pages/login/            # Pantalla de login
│   ├── catalog/
│   │   ├── pages/
│   │   │   ├── search/             # Home: grid de búsqueda TMDB
│   │   │   └── movie-detail/       # Detalle + agregar a lista
│   │   └── services/
│   │       └── catalog.service.ts  # Búsqueda y detalle TMDB vía backend
│   ├── watchlist/
│   │   ├── pages/watchlist-page/   # Lista "Por ver"
│   │   └── services/
│   │       └── watchlist.service.ts# CRUD watchlist vía backend
│   └── watched/
│       └── pages/watched-list/     # Lista "Ya vistas"
│
└── layout/
    ├── navbar/                     # Barra de navegación superior
    └── main-layout/                # Shell: navbar + router-outlet
```

---

## Rutas (app.routes.ts)

| Ruta | Componente | Auth | Lazy |
|---|---|---|---|
| `/login` | LoginComponent | No | Sí |
| `/` | MainLayoutComponent (shell) | Sí (guard) | — |
| `/` → `search` (default) | SearchComponent | Sí | Sí |
| `/catalog/:tmdbId` | MovieDetailComponent | Sí | Sí |
| `/watchlist` | WatchlistPageComponent | Sí | Sí |
| `/watched` | WatchedPageComponent | Sí | Sí |
| `**` | redirect → `/` | — | — |

---

## Pantallas

### 1. Login (`/login`)
- Fondo oscuro full-screen
- Logo "CineHub" centrado arriba (color azul)
- Formulario: usuario + contraseña
- Botón azul "Ingresar"
- Mensaje de error si falla
- Al loguearse → redirige a `/search`

### 2. Home / Catálogo (`/search`) — PANTALLA PRINCIPAL
- **Barra de búsqueda** arriba con input + botón "Buscar"
- **Grid de resultados** con `movie-card` (poster, título, año, rating TMDB)
- Click en card → `/catalog/:tmdbId?mediaType=MOVIE`
- Loading spinner mientras busca
- Mensaje "No se encontraron resultados" si vacío

### 3. Detalle de película/serie (`/catalog/:tmdbId`)
- **Backdrop** borroso de fondo (estilo Letterboxd)
- **Poster** grande a la izquierda
- **Info** a la derecha: título, fecha, rating TMDB, sinopsis
- **Botón "Agregar a Por Ver"** (si no está en watchlist)
- **Formulario "Marcar como vista"**: estrellas + reseña textarea + botón
- Botón de volver atrás

### 4. Por Ver (`/watchlist`)
- Lista vertical de cards con poster pequeño + título + año
- Botón "Quitar" en cada ítem
- Empty state: "Tu lista está vacía. Buscá algo para agregar."

### 5. Ya Vistas (`/watched`)
- Lista vertical con poster + título + año + estrellas + reseña
- Empty state: "Aún no marcaste nada como visto."

---

## Navbar

```
┌──────────────────────────────────────────────────────────────────┐
│  CineHub    Buscar    Por Ver    Ya Vistas    Juan  [Salir]      │
└──────────────────────────────────────────────────────────────────┘
```

- Fijo arriba (`position: sticky; top: 0`), fondo `--bg-secondary`, borde inferior `--border`
- "CineHub" en azul (`--accent`), font-weight 700
- Links activos con fondo `--accent-dim` y borde redondeado
- Nombre del usuario a la derecha + botón "Salir" con borde sutil

---

## Pasos de implementación

### Paso 1: Verificar que compile
```bash
cd cinehub-frontend
ng build
```
Si hay errores, arreglarlos antes de continuar.

### Paso 2: Configurar proxy (para conectar con el backend)
Crear `cinehub-frontend/proxy.conf.json`:
```json
{
  "/api": {
    "target": "http://localhost:8080",
    "secure": false
  }
}
```
Actualizar `angular.json` → architect → serve → options → proxyConfig:
```json
"proxyConfig": "proxy.conf.json"
```
Correr con:
```bash
ng serve --proxy-config proxy.conf.json
```

### Paso 3: Aplicar estilos globales
Reemplazar `src/styles.scss` con la paleta + reset:
```scss
@import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap');

*, *::before, *::after { box-sizing: border-box; }

body {
  margin: 0;
  font-family: 'Inter', -apple-system, BlinkMacSystemFont, sans-serif;
  background: var(--bg-primary);
  color: var(--text-primary);
  -webkit-font-smoothing: antialiased;
}
```

### Paso 4: Configurar `app.config.ts`
Providers necesarios:
- `provideRouter(routes)`
- `provideHttpClient(withInterceptors([authInterceptor]))`

### Paso 5: Implementar `app.routes.ts`
Rutas lazy-loaded con `loadComponent`:
```typescript
{
  path: 'search',
  loadComponent: () => import('./features/catalog/pages/search/search.component')
    .then(m => m.SearchComponent)
}
```

### Paso 6: Implementar auth
- `auth.service.ts`: login(), logout(), signal de usuario actual
- `auth.guard.ts`: redirect a `/login` si no autenticado
- `auth.interceptor.ts`: clona requests con `Authorization: Bearer`

### Paso 7: Implementar login page
- Formulario con FormsModule
- Llama a `authService.login()`
- Loading state + error message
- Estética: fondo oscuro, card centrada, botón azul

### Paso 8: Implementar layout
- `navbar.component.ts`: links, nombre usuario, logout
- `main-layout.component.ts`: navbar + router-outlet

### Paso 9: Implementar catálogo
- `catalog.service.ts`: search(), getDetail()
- `search.component.ts`: input + grid de movie-cards
- `movie-detail.component.ts`: detalle + acciones

### Paso 10: Implementar watchlist
- `watchlist.service.ts`: CRUD operations
- `watchlist-page.component.ts`: lista con remove
- `watched-list.component.ts`: lista con ratings

### Paso 11: Shared components
- `star-rating`: input value, output rate
- `movie-card`: input tmdbId, title, poster, etc.
- `loading-spinner`: spinner animado
- `tmdb-image.pipe`: transforma path a URL completa

### Paso 12: Verificar compilación final
```bash
ng build
```

---

## API endpoints consumidos

| Método | Endpoint | Componente |
|---|---|---|
| POST | `/api/v1/auth/login` | LoginComponent |
| GET | `/api/v1/catalog/search?q=...` | SearchComponent |
| GET | `/api/v1/catalog/{id}?mediaType=...` | MovieDetailComponent |
| POST | `/api/v1/watchlist/{tmdbId}` | MovieDetailComponent |
| PUT | `/api/v1/watchlist/{tmdbId}/watched` | MovieDetailComponent |
| GET | `/api/v1/watchlist` | WatchlistPageComponent |
| GET | `/api/v1/watchlist/watched` | WatchedPageComponent |
| DELETE | `/api/v1/watchlist/{tmdbId}` | WatchlistPageComponent |

---

## Convenciones de código

- **Componentes standalone**: todos usan `standalone: true`
- **Signals**: usar `signal()` para estado reactivo local
- **inject()**: usar `inject()` en vez de constructor injection
- **Lazy loading**: todas las rutas usan `loadComponent`
- **Inline templates**: componentes pequeños con template + styles inline
- **Nomenclatura**:
  - Páginas: `*.component.ts`
  - Servicios: `*.service.ts` (providedIn: 'root')
  - Modelos: interfaces en `core/models/`
  - Pipes: `*.pipe.ts` (standalone)

---

## Archivos existentes (20 archivos)

Los siguientes archivos ya están creados del scaffold anterior:
- **Core**: 4 models + auth service + guard + interceptor
- **Features**: 2 services + 5 page components
- **Shared**: 3 components + 1 pipe
- **Layout**: navbar + main-layout

Todos deben verificarse y ajustarse a la estética oscura + azul.
