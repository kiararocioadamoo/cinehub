# CineHub — Documento de Diseño de Software (SDD)
### Aplicación privada de seguimiento de películas/series para 2 usuarios

---

## 1. Propuesta de Arquitectura General

### 1.1 Visión general

CineHub es una aplicación web de **dos capas físicas** (SPA + API REST) sobre una arquitectura de **backend en N-capas** (Presentación / Aplicación / Dominio / Persistencia), consumiendo TMDB como fuente de catálogo y persistiendo en **MongoDB** las entidades propias de negocio (usuarios, interacciones, listas).

```
┌────────────────────┐        HTTPS/JSON        ┌───────────────────────────────┐
│   Angular SPA       │ ────────────────────────▶│      Spring Boot API          │
│  (Presentación)     │◀──────────────────────── │   (REST, N-Capas)             │
└────────────────────┘                           └───────────────┬───────────────┘
                                                                    │
                                     ┌──────────────────────────────┼───────────────────────────┐
                                     ▼                              ▼                            ▼
                          ┌────────────────────┐        ┌────────────────────┐       ┌─────────────────────┐
                          │  MongoDB Atlas/     │        │   TMDB REST API     │       │  Cache (Caffeine /  │
                          │  local (Mongo)      │        │  (catálogo externo) │       │  Redis opcional)     │
                          └────────────────────┘        └────────────────────┘       └─────────────────────┘
```

### 1.2 Capas del Backend

| Capa | Responsabilidad | Paquete |
|---|---|---|
| **Presentation (Web)** | Controllers REST, manejo de excepciones, validación de entrada | `presentation` / `web` |
| **Application (Service)** | Orquestación de casos de uso, interfaces `Service` + `ServiceImpl`, transacciones | `application` / `service` |
| **Domain** | Entidades de dominio, reglas de negocio, Value Objects | `domain` |
| **Infrastructure/Persistence** | Repositorios Mongo, clientes HTTP externos (TMDB), mappers de infraestructura | `infrastructure` |
| **Cross-cutting** | DTOs, Mappers (MapStruct), config, seguridad, manejo global de errores | `common` / `config` |

### 1.3 Principios y patrones aplicados

- **SOLID**
  - *SRP*: cada `ServiceImpl` resuelve un único caso de uso de negocio (ej. `WatchlistService` ≠ `ReviewService`).
  - *OCP*: nuevas fuentes de catálogo (ej. otra API además de TMDB) se agregan implementando `CatalogProvider` sin tocar el código existente.
  - *LSP/ISP*: interfaces pequeñas y específicas (`MovieCatalogService`, `RatingService`) en lugar de una interfaz "god service".
  - *DIP*: los controllers dependen de interfaces (`WatchlistService`), no de implementaciones concretas; Spring inyecta la implementación.
- **Patrones de diseño**
  - **DTO + Mapper (MapStruct)**: desacopla el modelo de dominio del contrato expuesto por la API.
  - **Repository Pattern**: `Spring Data MongoDB` sobre interfaces `MongoRepository`.
  - **Facade**: `TmdbClientService` como fachada del `RestClient`/`WebClient` hacia TMDB, ocultando detalles HTTP.
  - **Strategy**: proveedor de catálogo intercambiable (`CatalogProvider` → `TmdbCatalogProvider`).
  - **Builder**: construcción de DTOs de respuesta compuestos (ej. `MovieDetailResponse` que combina datos TMDB + interacción local).
  - **Global Exception Handler (`@ControllerAdvice`)**: patrón Chain of Responsibility implícito para errores.

### 1.4 Decisiones clave de diseño

1. **TMDB no se persiste como catálogo completo**: solo se guarda el `tmdbId`, `mediaType` (movie/tv) y un snapshot mínimo (título, poster, año) para evitar duplicar datos que cambian y ya son servidos por TMDB bajo demanda, con caché para evitar rate-limit.
2. **Autenticación simple para 2 usuarios**: JWT con usuarios "seedeados" (no hay registro público). Alcanza con Spring Security + login con usuario/contraseña.
3. **Listas como estado de una interacción, no como colecciones separadas**: una única entidad `WatchInteraction` con un campo `status` (`TO_WATCH` / `WATCHED`) evita duplicar modelos y facilita mover un ítem de una lista a otra (transición de estado en vez de mover documentos).
4. **Diseño orientado a documentos (MongoDB)**: se favorece la desnormalización controlada — cada interacción "vive" en su propio documento referenciando `userId` y `tmdbId`, en lugar de forzar un modelo relacional artificial.

---

## 2. Estructura de Carpetas / Paquetes

### 2.1 Backend — Spring Boot (Maven, `com.cinehub`)

```
cinehub-backend/
├── pom.xml
├── src/
│   ├── main/
│   │   ├── java/com/cinehub/
│   │   │   ├── CineHubApplication.java
│   │   │   │
│   │   │   ├── config/                      # Configuración transversal
│   │   │   │   ├── SecurityConfig.java
│   │   │   │   ├── WebClientConfig.java      # cliente HTTP hacia TMDB
│   │   │   │   ├── MongoConfig.java
│   │   │   │   ├── CacheConfig.java
│   │   │   │   └── OpenApiConfig.java
│   │   │   │
│   │   │   ├── presentation/                 # Capa de Presentación (Web)
│   │   │   │   ├── controller/
│   │   │   │   │   ├── AuthController.java
│   │   │   │   │   ├── CatalogController.java
│   │   │   │   │   ├── WatchlistController.java
│   │   │   │   │   └── ReviewController.java
│   │   │   │   ├── advice/
│   │   │   │   │   └── GlobalExceptionHandler.java
│   │   │   │   └── dto/
│   │   │   │       ├── request/
│   │   │   │       │   ├── AddToWatchlistRequest.java
│   │   │   │       │   ├── MarkAsWatchedRequest.java
│   │   │   │       │   └── ReviewRequest.java
│   │   │   │       └── response/
│   │   │   │           ├── MovieSummaryResponse.java
│   │   │   │           ├── MovieDetailResponse.java
│   │   │   │           └── InteractionResponse.java
│   │   │   │
│   │   │   ├── application/                  # Capa de Aplicación (casos de uso)
│   │   │   │   ├── service/
│   │   │   │   │   ├── CatalogService.java              # interface
│   │   │   │   │   ├── WatchlistService.java            # interface
│   │   │   │   │   ├── ReviewService.java                # interface
│   │   │   │   │   └── impl/
│   │   │   │   │       ├── CatalogServiceImpl.java
│   │   │   │   │       ├── WatchlistServiceImpl.java
│   │   │   │   │       └── ReviewServiceImpl.java
│   │   │   │   └── mapper/
│   │   │   │       ├── MovieMapper.java        # MapStruct
│   │   │   │       └── InteractionMapper.java  # MapStruct
│   │   │   │
│   │   │   ├── domain/                        # Modelo de dominio (entidades Mongo)
│   │   │   │   ├── model/
│   │   │   │   │   ├── User.java
│   │   │   │   │   ├── WatchInteraction.java
│   │   │   │   │   └── enums/
│   │   │   │   │       ├── WatchStatus.java     # TO_WATCH, WATCHED
│   │   │   │   │       └── MediaType.java        # MOVIE, TV
│   │   │   │   └── exception/
│   │   │   │       ├── ResourceNotFoundException.java
│   │   │   │       └── ExternalApiException.java
│   │   │   │
│   │   │   └── infrastructure/                # Persistencia + integraciones externas
│   │   │       ├── persistence/
│   │   │       │   └── repository/
│   │   │       │       ├── UserRepository.java             # MongoRepository
│   │   │       │       └── WatchInteractionRepository.java # MongoRepository
│   │   │       └── external/
│   │   │           └── tmdb/
│   │   │               ├── TmdbClient.java          # interface (Strategy/Facade)
│   │   │               ├── TmdbClientImpl.java
│   │   │               └── dto/
│   │   │                   ├── TmdbMovieDto.java
│   │   │                   └── TmdbSearchResultDto.java
│   │   │
│   │   └── resources/
│   │       ├── application.yml
│   │       ├── application-dev.yml
│   │       └── application-prod.yml
│   │
│   └── test/
│       └── java/com/cinehub/
│           ├── application/service/impl/      # tests unitarios de services (Mockito)
│           ├── presentation/controller/        # tests de controllers (@WebMvcTest)
│           ├── infrastructure/external/tmdb/    # tests con MockWebServer/WireMock
│           └── integration/                     # tests de integración (Testcontainers + Mongo)
```

> **Nota sobre testing:** al aislar `Service`/`ServiceImpl` con interfaces, cada capa se testea mockeando la capa inferior (Controller → mock Service; Service → mock Repository/TmdbClient), permitiendo tests unitarios rápidos + una suite de integración acotada con **Testcontainers (MongoDB)**.

### 2.2 Frontend — Angular (standalone components, Angular 17+)

```
cinehub-frontend/
├── angular.json
├── package.json
├── src/
│   ├── app/
│   │   ├── app.config.ts
│   │   ├── app.routes.ts
│   │   │
│   │   ├── core/                         # Singleton: se instancia una vez
│   │   │   ├── auth/
│   │   │   │   ├── auth.service.ts
│   │   │   │   ├── auth.guard.ts
│   │   │   │   └── auth.interceptor.ts
│   │   │   ├── interceptors/
│   │   │   │   └── error.interceptor.ts
│   │   │   └── models/                   # interfaces TS que espejan los DTO del back
│   │   │       ├── movie.model.ts
│   │   │       ├── interaction.model.ts
│   │   │       └── user.model.ts
│   │   │
│   │   ├── shared/                       # componentes/pipes/directivas reutilizables
│   │   │   ├── components/
│   │   │   │   ├── star-rating/
│   │   │   │   ├── movie-card/
│   │   │   │   └── loading-spinner/
│   │   │   ├── pipes/
│   │   │   │   └── tmdb-image.pipe.ts
│   │   │   └── directives/
│   │   │
│   │   ├── features/                     # Módulos por dominio funcional (lazy-loaded)
│   │   │   ├── auth/
│   │   │   │   └── pages/login/
│   │   │   ├── catalog/                  # búsqueda y detalle TMDB
│   │   │   │   ├── pages/
│   │   │   │   │   ├── search/
│   │   │   │   │   └── movie-detail/
│   │   │   │   └── services/
│   │   │   │       └── catalog.service.ts
│   │   │   ├── watchlist/                # "Por ver"
│   │   │   │   ├── pages/watchlist-page/
│   │   │   │   └── services/
│   │   │   │       └── watchlist.service.ts
│   │   │   └── watched/                  # "Ya vistas" + reseñas/rating
│   │   │       ├── pages/
│   │   │       │   ├── watched-list/
│   │   │       │   └── review-form/
│   │   │       └── services/
│   │   │           └── review.service.ts
│   │   │
│   │   └── layout/
│   │       ├── navbar/
│   │       └── main-layout/
│   │
│   ├── environments/
│   │   ├── environment.ts
│   │   └── environment.prod.ts
│   └── styles/
```

> Cada `feature` sigue **Smart/Dumb Components**: páginas (`pages/`) orquestan estado y llaman servicios; los componentes de `shared/components` son *presentacionales puros* (reciben `@Input`, emiten `@Output`), lo cual facilita testear con **Jasmine/Karma o Jest** sin necesidad de mockear HTTP en cada componente.

---

## 3. Modelo de Datos (adaptado a MongoDB — documentos, no tablas)

Como pediste Mongo, el "modelo entidad-relación" se traduce a un **modelo de documentos con referencias lógicas** (no hay FKs reales; se referencia por `ObjectId`/id lógico y se resuelve en la capa de aplicación).

### 3.1 Colección `users`

```json
{
  "_id": "ObjectId",
  "username": "juan",
  "displayName": "Juan",
  "passwordHash": "$2a$10$...",
  "role": "MEMBER",
  "createdAt": "2026-01-10T12:00:00Z"
}
```
- Solo 2 documentos existirán en producción (usuarios fijos, seedeados por migración/CLI, sin registro público).

### 3.2 Colección `watch_interactions` (núcleo del dominio)

Esta es la entidad que **unifica** "lista por ver", "lista vista", calificación y reseña — todo es el ciclo de vida de una misma interacción usuario↔título.

```json
{
  "_id": "ObjectId",
  "userId": "ObjectId (ref -> users)",
  "tmdbId": 550,
  "mediaType": "MOVIE",              // MOVIE | TV
  "status": "WATCHED",               // TO_WATCH | WATCHED
  "movieSnapshot": {                 // copia mínima para no depender 100% de TMDB en listados
    "title": "Fight Club",
    "posterPath": "/pB8BM7pdSp6B6Ih7QZ4DrQ3PmJK.jpg",
    "releaseYear": 1999
  },
  "rating": 4.5,                     // 0.5 - 5, null si aún no se calificó
  "review": "Excelente giro final...",
  "watchedAt": "2026-07-10T22:00:00Z",  // fecha en la que la vieron
  "addedToListAt": "2026-06-01T09:00:00Z",
  "sharedWith": ["ObjectId(userA)", "ObjectId(userB)"],  // ambos usuarios ven el mismo ítem
  "createdAt": "2026-06-01T09:00:00Z",
  "updatedAt": "2026-07-10T22:05:00Z"
}
```

**Índices recomendados:**
```javascript
db.watch_interactions.createIndex({ tmdbId: 1, mediaType: 1 }, { unique: false });
db.watch_interactions.createIndex({ status: 1, updatedAt: -1 });     // listados rápidos por lista
db.watch_interactions.createIndex({ userId: 1, status: 1 });
```

### 3.3 Diagrama lógico (referencias, no FKs)

```
┌───────────────────┐          referencia lógica          ┌────────────────────────────┐
│      users         │ ◀────────────────────────────────── │     watch_interactions      │
│  _id                │        userId (creador/autor)       │  _id                        │
│  username           │                                      │  userId                     │
│  displayName        │                                      │  tmdbId  ──▶ (TMDB externo) │
└───────────────────┘                                      │  mediaType                   │
                                                             │  status                      │
                                                             │  rating / review             │
                                                             │  watchedAt                   │
                                                             │  movieSnapshot (embebido)     │
                                                             └────────────────────────────┘
```

> **¿Por qué no separar "Watchlist" y "Review" en colecciones distintas?**
> Porque en este dominio una reseña **siempre** pertenece a una interacción "vista", y separar generaría joins innecesarios en una base no relacional. Si a futuro quisieran reseñas múltiples por título (ej. cada usuario reseña por separado en vez de compartir una reseña), se factoriza `rating`/`review` a una sub-colección `reviews` con `interactionId` + `userId`. El diseño actual ya deja `userId` explícito para habilitar ese split sin migración traumática.

---

## 4. Flujo de Datos End-to-End: "Agregar película a Ya Vistas"

**Escenario:** el usuario ya tiene la película en "Por ver" (o la agrega directo desde el buscador) y la marca como vista, con rating y reseña.

```
1. [Angular] MovieDetailPage
   └─ Usuario completa StarRatingComponent (4.5) + textarea reseña + selecciona fecha
   └─ Click "Marcar como vista"

2. [Angular] WatchedService.markAsWatched(tmdbId, dto)
   └─ POST /api/v1/interactions/{tmdbId}/watched
      Body: { rating: 4.5, review: "...", watchedAt: "2026-07-10" }
      Header: Authorization: Bearer <JWT>

3. [Spring Boot] WatchlistController.markAsWatched()
   └─ Valida DTO (@Valid MarkAsWatchedRequest)
   └─ Extrae userId del JWT (SecurityContext)
   └─ Delega a WatchlistService.markAsWatched(userId, tmdbId, request)

4. [Spring Boot] WatchlistServiceImpl.markAsWatched()
   a) Busca WatchInteraction existente (userId + tmdbId) en WatchInteractionRepository
      - Si NO existe (se marcó directo sin pasar por "por ver"):
        → CatalogService.getMovieSnapshot(tmdbId) llama a TmdbClient (con caché)
        → construye un nuevo WatchInteraction con status=TO_WATCH primero (regla de negocio: 
           toda película vista tuvo que "existir" como interacción)
      - Si existe:
        → reutiliza el documento
   b) Aplica transición de estado: status = WATCHED
   c) Setea rating, review, watchedAt, updatedAt
   d) repository.save(interaction)

5. [MongoDB] Persiste el documento actualizado en watch_interactions

6. [Spring Boot] InteractionMapper (MapStruct) 
   └─ convierte WatchInteraction (dominio) → InteractionResponse (DTO)

7. [Spring Boot] Controller retorna 200 OK con InteractionResponse

8. [Angular] WatchedService recibe response
   └─ Actualiza el estado local (signal/store) 
   └─ MovieDetailPage re-renderiza: badge "Vista el 10/07/2026", estrellas fijas, reseña visible
   └─ (Opcional) WatchlistPage remueve el ítem de "Por ver" reactivamente vía store compartido
```

**Puntos clave de diseño en este flujo:**
- El **Controller nunca habla con TMDB ni con Mongo directamente** — todo pasa por la interfaz `WatchlistService`, cumpliendo DIP.
- El **snapshot de la película** se resuelve una sola vez (al crear la interacción) y no en cada lectura, evitando llamadas repetidas a TMDB y protegiendo contra su rate-limit.
- La reseña y el rating viajan **junto con la transición de estado** en un único request, evitando estados intermedios inconsistentes (ítem "vista" sin rating aún es válido, pero nunca "vista" sin `watchedAt`).

---

## 5. Implementación con MongoDB — Guía práctica

### 5.1 Dependencias (Maven `pom.xml`)

```xml
<dependency>
    <groupId>org.springframework.boot</groupId>
    <artifactId>spring-boot-starter-data-mongodb</artifactId>
</dependency>
<dependency>
    <groupId>org.springframework.boot</groupId>
    <artifactId>spring-boot-starter-validation</artifactId>
</dependency>
<!-- Testing -->
<dependency>
    <groupId>org.testcontainers</groupId>
    <artifactId>mongodb</artifactId>
    <scope>test</scope>
</dependency>
```

### 5.2 Configuración (`application.yml`)

```yaml
spring:
  data:
    mongodb:
      uri: ${MONGODB_URI:mongodb://localhost:27017/cinehub}
      auto-index-creation: true
```

> Para producción: usar **MongoDB Atlas** (free tier M0 alcanza sobradamente para 2 usuarios) y setear `MONGODB_URI` como variable de entorno con el connection string `mongodb+srv://...`.

### 5.3 Entidad de dominio con anotaciones Spring Data

```java
@Document(collection = "watch_interactions")
@CompoundIndexes({
    @CompoundIndex(name = "user_status_idx", def = "{'userId': 1, 'status': 1}")
})
public class WatchInteraction {

    @Id
    private String id;

    @Indexed
    private String userId;

    private Long tmdbId;
    private MediaType mediaType;
    private WatchStatus status;
    private MovieSnapshot movieSnapshot;   // objeto embebido
    private Double rating;
    private String review;
    private Instant watchedAt;
    private Instant addedToListAt;

    @CreatedDate
    private Instant createdAt;
    @LastModifiedDate
    private Instant updatedAt;

    // getters/setters o Lombok @Data
}
```

Habilitar auditoría automática de `createdAt`/`updatedAt`:

```java
@Configuration
@EnableMongoAuditing
public class MongoConfig {
}
```

### 5.4 Repositorio (interfaz — Spring Data la implementa en runtime)

```java
public interface WatchInteractionRepository extends MongoRepository<WatchInteraction, String> {

    Optional<WatchInteraction> findByUserIdAndTmdbIdAndMediaType(
            String userId, Long tmdbId, MediaType mediaType);

    List<WatchInteraction> findByStatusOrderByUpdatedAtDesc(WatchStatus status);

    // Para queries más ricas (filtros combinados), usar Criteria API con MongoTemplate
}
```

Para consultas dinámicas más complejas (ej. filtrar por rango de fechas + rating mínimo), inyectar `MongoTemplate` en un repositorio custom (`@Repository` + `Criteria.where(...)`) en vez de forzarlo en el `MongoRepository` derivado — mantiene el patrón Repository limpio (interfaz simple + implementación custom cuando se necesita).

### 5.5 Testing con Testcontainers (Mongo real, no mocks, para tests de integración)

```java
@SpringBootTest
@Testcontainers
class WatchInteractionRepositoryIT {

    @Container
    static MongoDBContainer mongo = new MongoDBContainer("mongo:7.0");

    @DynamicPropertySource
    static void mongoProps(DynamicPropertyRegistry registry) {
        registry.add("spring.data.mongodb.uri", mongo::getReplicaSetUrl);
    }

    @Autowired
    private WatchInteractionRepository repository;

    @Test
    void shouldFindByUserAndTmdbId() {
        // given / when / then
    }
}
```

Para los **tests unitarios** de `WatchlistServiceImpl`, mockear el repositorio con Mockito (`@Mock WatchInteractionRepository`, `@InjectMocks WatchlistServiceImpl`) — así no dependés de Mongo real y la suite corre en milisegundos; reservás Testcontainers solo para un puñado de tests de integración por repositorio.

### 5.6 Notas de modelado Mongo-específicas

- **Embeber vs referenciar**: `movieSnapshot` va **embebido** (se lee siempre junto con la interacción, cambia poco, es pequeño). `userId` y `tmdbId` quedan como **referencia lógica** (no embebemos el usuario completo, ni el objeto completo de TMDB).
- **Sin transacciones multi-documento** necesarias en el flujo principal: cada operación toca un solo documento (`WatchInteraction`), por lo que no hace falta usar `@Transactional` con Mongo (que requiere replica set). Si más adelante se agregan operaciones multi-documento, Mongo 4.0+ lo soporta vía `MongoTransactionManager`.
- **Migraciones/seed de los 2 usuarios**: usar **Mongock** (equivalente a Flyway/Liquibase para Mongo) para versionar el seed inicial de `users` y la creación de índices, en vez de scripts manuales.

---

## Resumen ejecutivo

| Ítem | Decisión |
|---|---|
| Arquitectura | N-capas (Presentation → Application → Domain → Infrastructure) |
| Persistencia | MongoDB (documentos, sin FKs, con referencias lógicas) |
| Entidad central | `WatchInteraction` (unifica watchlist + watched + review + rating) |
| Integración externa | TMDB vía `TmdbClient` (Facade/Strategy) + caché |
| Contrato API | DTOs + MapStruct, nunca se expone la entidad de dominio directamente |
| Testing | Unitario (Mockito) por capa + Integración (Testcontainers Mongo) |
| Auth | JWT simple, 2 usuarios fijos, sin registro público |
