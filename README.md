# El Urbano + Parche Pereirano

Plataforma web que aloja dos proyectos:

- **El Urbano**: noticias jocosas y de la gente, publicadas por editores y filtrables por día o tipo.
- **Parche Pereirano**: entretenimiento y turismo. Sitios y eventos en el mapa, muros con instantáneas y calificaciones, perfiles de usuario.

| Carpeta | Contenido |
|---|---|
| [`backend/`](backend/) | Microservicios Node.js (DDD) + MariaDB + MongoDB + Redis, todo en Docker |
| [`frontend/`](frontend/) | Aplicación Angular 22 |
| [`docs/`](docs/) | Documentación |
| [`images/`](images/) | Logos originales |

## Documentación

- [Especificaciones técnicas](docs/ESPECIFICACIONES_TECNICAS.md): arquitectura, dependencias, patrones, estructura, API y cómo ejecutar.
- [Levantamiento de requerimientos](docs/LEVANTAMIENTO_DE_REQUERIMIENTOS.md): qué necesita la aplicación, actores, requerimientos, reglas de negocio y hoja de ruta.

## Inicio rápido

Requisitos: Docker Desktop y Node.js 22.12+ (o 24).

```bash
# 1. Backend (gateway en http://localhost:8080)
cd backend
docker compose up -d --build

# 2. Frontend (http://localhost:4200)
cd ../frontend
npm install
npm start
```

Usuario inicial: **admin@elurbano.co** / **Admin123*** (super administrador). Cambia esta contraseña y `JWT_SECRET` antes de usarlo en producción (ver `backend/.env.example`).

Para borrar todos los datos y volver a los de ejemplo: `cd backend && docker compose down -v && docker compose up -d`.
