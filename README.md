# CineHub

Catálogo de películas y series con watchlist compartida.

## Requisitos

- Java 21
- Node.js (npm)
- MongoDB en `localhost:27017`

## Backend (cinehub-backend)

Levanta el backend en `http://localhost:8080`:

```bash
cd cinehub-backend
./mvnw spring-boot:run
```

## Frontend (cinehub-frontend)

Levanta el frontend en `http://localhost:4200`:

```bash
cd cinehub-frontend
npm install
npm start
```

## Orden de arranque

1. MongoDB
2. Backend (puerto 8080)
3. Frontend (puerto 4200)
