# CineHub Backend — Resumen de Implementación

## Stack Tecnológico

| Componente | Tecnología | Versión |
|---|---|---|
| Runtime | Java | 21 |
| Framework | Spring Boot | 4.1.0 |
| Build | Maven | 3.x |
| Persistencia | MongoDB (Spring Data) | via starter |
| Seguridad | Spring Security + JWT (JJWT) | 0.12.6 |
| HTTP Client | RestClient (Spring 7) | via starter |
| Caché | Caffeine | via starter |
| Mapeo DTOs | MapStruct | 1.6.3 |
| Boilerplate | Lombok | via starter |
| Validación | Jakarta Validation | via starter |
| Testing | JUnit 5 + Mockito + Testcontainers | 1.21.0 |

---

## Estructura de Paquetes

```
com.cinehub
├── CineHubApplication.java
├── config/
│   ├── SecurityConfig.java          # Filter chain, JWT, PasswordEncoder
│   ├── JwtService.java              # Generación y validación de tokens JWT
│   ├── JwtAuthenticationFilter.java # Filtro que intercepta requests Bearer
│   ├── CustomUserDetailsService.java# Carga usuarios desde MongoDB
│   ├── DataSeeder.java              # Seed de 2 usuarios al arrancar
│   ├── MongoConfig.java             # @EnableMongoAuditing
│   ├── CacheConfig.java             # @EnableCaching + Caffeine
│   └── TmdbConfig.java              # RestClient hacia TMDB API
├── domain/
│   ├── model/
│   │   ├── User.java                # @Document("users")
│   │   ├── WatchInteraction.java    # @Document("watch_interactions")
│   │   ├── MovieSnapshot.java       # Value object embebido
│   │   └── enums/
│   │       ├── WatchStatus.java     # TO_WATCH, WATCHED
│   │       └── MediaType.java       # MOVIE, TV
│   └── exception/
│       ├── ResourceNotFoundException.java
│       └── ExternalApiException.java
├── infrastructure/
│   ├── persistence/
│   │   └── repository/
│   │       ├── UserRepository.java
│   │       └── WatchInteractionRepository.java
│   └── external/
│       └── tmdb/
│           ├── TmdbClient.java          # Interface (Strategy pattern)
│           ├── TmdbClientImpl.java      # RestClient + @Cacheable
│           └── dto/
│               ├── TmdbMovieDto.java
│               ├── TmdbTvDto.java
│               ├── TmdbSearchResultDto.java
│               └── TmdbSearchItemDto.java
├── application/
│   ├── service/
│   │   ├── CatalogService.java      # Interface
│   │   ├── WatchlistService.java    # Interface
│   │   └── impl/
│   │       ├── CatalogServiceImpl.java  # Snapshot desde TMDB
│   │       └── WatchlistServiceImpl.java# Lógica core de listas
│   └── mapper/
│       └── InteractionMapper.java   # MapStruct: Entity → Response DTO
└── presentation/
    ├── controller/
    │   ├── AuthController.java
    │   ├── WatchlistController.java
    │   └── CatalogController.java
    ├── dto/
    │   ├── request/
    │   │   ├── LoginRequest.java
    │   │   ├── AddToWatchlistRequest.java
    │   │   └── MarkAsWatchedRequest.java
    │   └── response/
    │       ├── LoginResponse.java
    │       ├── ErrorResponse.java
    │       ├── InteractionResponse.java
    │       ├── MovieSnapshotResponse.java
    │       └── CatalogSearchResponse.java
    └── advice/
        └── GlobalExceptionHandler.java
```

---

## API REST

### Autenticación

| Método | Ruta | Auth | Descripción |
|---|---|---|---|
| `POST` | `/api/v1/auth/login` | No | Login, retorna JWT |

### Watchlist

| Método | Ruta | Auth | Descripción |
|---|---|---|---|
| `POST` | `/api/v1/watchlist/{tmdbId}` | JWT | Agregar a "Por ver" |
| `PUT` | `/api/v1/watchlist/{tmdbId}/watched` | JWT | Marcar como vista (+ rating/reseña) |
| `GET` | `/api/v1/watchlist` | JWT | Ver lista "Por ver" |
| `GET` | `/api/v1/watchlist/watched` | JWT | Ver lista "Ya vista" |
| `DELETE` | `/api/v1/watchlist/{tmdbId}` | JWT | Quitar de la lista |

### Catálogo (TMDB)

| Método | Ruta | Auth | Descripción |
|---|---|---|---|
| `GET` | `/api/v1/catalog/search?q=...&page=1` | JWT | Buscar películas + series |
| `GET` | `/api/v1/catalog/{tmdbId}?mediaType=MOVIE` | JWT | Detalle de película/serie |

---

## Modelo de Datos (MongoDB)

### Colección `users`
```json
{
  "_id": "ObjectId",
  "username": "juan",
  "displayName": "Juan",
  "passwordHash": "$2a$10$...",
  "role": "MEMBER",
  "createdAt": "2026-07-14T..."
}
```

### Colección `watch_interactions`
```json
{
  "_id": "ObjectId",
  "userId": "ObjectId (ref → users)",
  "tmdbId": 550,
  "mediaType": "MOVIE",
  "status": "WATCHED",
  "movieSnapshot": {
    "title": "Fight Club",
    "posterPath": "/pB8BM7pdSp6B6Ih7QZ4DrQ3PmJK.jpg",
    "releaseYear": 1999
  },
  "rating": 4.5,
  "review": "Excelente giro final...",
  "watchedAt": "2026-07-10T22:00:00Z",
  "addedToListAt": "2026-06-01T09:00:00Z",
  "sharedWith": ["ObjectId(userA)", "ObjectId(userB)"],
  "createdAt": "2026-06-01T09:00:00Z",
  "updatedAt": "2026-07-10T22:05:00Z"
}
```

### Índices
- `users`: `username` (unique)
- `watch_interactions`: `userId + status` (compound), `userId` (individual), `tmdbId + mediaType`

---

## Configuración

### `application.properties`
```properties
spring.application.name=cinehub
spring.data.mongodb.uri=${MONGODB_URI:mongodb://localhost:27017/cinehub}
spring.data.mongodb.auto-index-creation=true

jwt.secret=${JWT_SECRET:cinehub-dev-secret-key...}
jwt.expiration=86400000

tmdb.api-key=${TMDB_API_KEY:...}
tmdb.base-url=https://api.themoviedb.org/3
tmdb.image-base-url=https://image.tmdb.org/t/p/w500

spring.cache.type=caffeine
spring.cache.caffeine.spec=maximumSize=500,expireAfterWrite=1h
```

### Variables de entorno (producción)
- `MONGODB_URI` — connection string de MongoDB Atlas
- `JWT_SECRET` — secret key para JWT (mínimo 32 chars)
- `TMDB_API_KEY` — API key de The Movie Database

---

## Testing

### Tests unitarios (Mockito)
| Archivo | Qué testea |
|---|---|
| `WatchlistServiceImplTest` | 8 tests: add, mark as watched, get list, remove |
| `CatalogServiceImplTest` | 3 tests: snapshot de movie, TV, fechas null |

### Tests de controller (@SpringBootTest + MockMvc)
| Archivo | Qué testea |
|---|---|
| `WatchlistControllerTest` | 5 tests: CRUD de watchlist |
| `AuthControllerTest` | 2 tests: login OK, campos faltantes |
| `CatalogControllerTest` | 4 tests: search, movie detail, TV detail, 401 |

### Tests de integración (Testcontainers + MongoDB)
| Archivo | Qué testea |
|---|---|
| `CineHubApplicationTests` | Context loads con Mongo real |
| `WatchInteractionRepositoryIT` | 3 tests: save/find, query by status, exists |
| `UserRepositoryIT` | 3 tests: save/find, not found, count |

### Correr tests
```bash
# Todos los tests (requiere Docker para Testcontainers)
./mvnw test

# Solo unitarios (rápidos, sin Docker)
./mvnw test -Dtest="*Test"

# Solo integración
./mvnw test -Dtest="*IT"
```

---

## Patrones de Diseño Aplicados

- **N-capas**: Presentation → Application → Domain → Infrastructure
- **Repository Pattern**: Spring Data Mongo sobre interfaces `MongoRepository`
- **Strategy**: `TmdbClient` intercambiable (fácil agregar otra API de catálogo)
- **Facade**: `TmdbClientImpl` oculta detalles HTTP de TMDB
- **DTO + MapStruct**: desacopla entidades de dominio del contrato API
- **Global Exception Handler**: `@RestControllerAdvice` centraliza errores
- **Cache-Aside**: Caffeine con TTL 1h para respuestas de TMDB
