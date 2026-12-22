# Especificaciones técnicas — Plataforma El Urbano + Parche Pereirano

> Documento técnico de la versión inicial (MVP). Describe qué se construyó, cómo está organizado, qué dependencias usa, qué patrones aplica y cómo se ejecuta.
> Para el *qué* y el *por qué* del negocio, ver [LEVANTAMIENTO_DE_REQUERIMIENTOS.md](./LEVANTAMIENTO_DE_REQUERIMIENTOS.md).

---

## 1. Resumen

La plataforma expone dos productos sobre una misma base técnica:

| Producto | Qué hace | Almacenamiento principal |
|---|---|---|
| **El Urbano** | Medio de noticias "de la gente": editores publican noticias por categoría; el público las lee y filtra por día, rango, tipo o texto. | MariaDB |
| **Parche Pereirano** | Entretenimiento y turismo: contenido de entretenimiento, sitios turísticos y eventos ubicados en el mapa, muros de instantáneas con calificación y perfiles tipo red social. | MongoDB |

Ambos comparten identidad (usuarios y roles) y un servicio de medios (subida y procesamiento de imágenes).

**Decisiones clave**

- **Backend**: Node.js 24 + Express 5, **microservicios** organizados por **bounded context (DDD)**, cada uno con su propia base de datos, todos en **Docker**.
- **Frontend**: **Angular 22** (componentes standalone, *signals*, *zoneless*), en su propia carpeta.
- **Bases de datos**: **MariaDB** (relacional) para identidad y noticias; **MongoDB** (documental) para Parche y metadatos de medios; **Redis** como broker de la cola de trabajos.
- **Patrones transversales**: inyección de dependencias (Awilix / Angular DI), Worker (productor/consumidor con BullMQ), jerarquía de errores con manejador central, API Gateway, Repository, Ports & Adapters.

---

## 2. Arquitectura general

```mermaid
flowchart LR
    subgraph Cliente
        A[Angular 22<br/>localhost:4200]
    end

    A -- "/api/*" --> G[API Gateway<br/>:8080]

    G -- /api/identity --> I[identity-service<br/>:3001]
    G -- /api/urbano --> N[news-service<br/>:3002]
    G -- /api/parche --> P[parche-service<br/>:3003]
    G -- /api/media --> M[media-service API<br/>:3004]

    I --> DB1[(MariaDB<br/>identity_db)]
    N --> DB2[(MariaDB<br/>news_db)]
    P --> DB3[(MongoDB<br/>parche_db)]
    M --> DB4[(MongoDB<br/>media_db)]

    M -- "encola trabajo" --> R[(Redis<br/>cola BullMQ)]
    R -- "consume" --> W[media-worker]
    W --> DB4
    M <-.volumen compartido.-> V[(media_files)]
    W <-.volumen compartido.-> V
```

- El frontend **solo conoce el gateway** (`/api/...`). En desarrollo, `ng serve` redirige `/api` a `http://localhost:8080` con `frontend/proxy.conf.json`.
- Los microservicios **no exponen puertos al host**; solo el gateway (8080) y las bases de datos (para herramientas de desarrollo).
- **Autenticación sin estado**: `identity-service` emite un JWT; los demás servicios lo verifican con el secreto compartido, sin consultar la BD de identidad.
- **Database per service**: ningún servicio lee la base de datos de otro. Cuando un contexto necesita datos de otro, los recibe en el JWT o los guarda como copia local (proyección).

### 2.1 Contenedores (docker-compose)

| Servicio | Imagen / build | Puerto host | Depende de |
|---|---|---|---|
| `mariadb` | `mariadb:11.4` | 3307 → 3306 | — |
| `mongodb` | `mongo:4.4` (configurable con `MONGO_IMAGE`) | 27019 → 27017 | — |
| `redis` | `redis:7-alpine` | — | — |
| `identity-service` | `services/identity-service/Dockerfile` | — | mariadb (healthy) |
| `news-service` | `services/news-service/Dockerfile` | — | mariadb (healthy) |
| `parche-service` | `services/parche-service/Dockerfile` | — | mongodb (healthy) |
| `media-service` | `services/media-service/Dockerfile` | — | mongodb, redis |
| `media-worker` | misma imagen que media-service, comando `node src/worker.js` | — | mongodb, redis |
| `api-gateway` | `services/api-gateway/Dockerfile` | **8080** | todos los servicios |

Volúmenes: `mariadb_data`, `mongo_data`, `redis_data`, `media_files` (archivos subidos, compartido entre API y worker).

> **Nota de hardware**: MongoDB 5+ exige CPU con instrucciones AVX. La máquina de desarrollo actual (Intel i7-860) no las tiene, por eso el valor por defecto es `mongo:4.4` (el driver de Mongoose 9 soporta MongoDB ≥ 4.4). En un servidor moderno basta con `MONGO_IMAGE=mongo:8` en `backend/.env`.

---

## 3. Estructura de carpetas

```
urban/
├── backend/                         ← todo lo que corre en Docker
│   ├── docker-compose.yml           orquestación de los 9 contenedores
│   ├── .env.example                 variables configurables (copiar a .env)
│   ├── .dockerignore
│   ├── infra/mariadb/init/          SQL inicial: crea identity_db y news_db
│   ├── shared/                      "Shared Kernel" (@urbano/shared)
│   │   ├── index.js
│   │   └── src/
│   │       ├── errors.js            jerarquía AppError (patrón de errores)
│   │       ├── http/                error-handler, error-mappers, request-id, validate
│   │       ├── auth/                createAuth (JWT authenticate/authorize), ROLES
│   │       ├── db/sql-migrator.js   migraciones SQL versionadas
│   │       ├── logger.js            logger JSON estructurado
│   │       └── utils/               env, retry, slugify, paginate
│   └── services/
│       ├── api-gateway/             enrutamiento, CORS, helmet, rate limit, health agregado
│       ├── identity-service/        usuarios, roles, JWT            (MariaDB)
│       ├── news-service/            noticias y categorías           (MariaDB)
│       ├── parche-service/          sitios, eventos, muros, perfiles, entretenimiento (MongoDB)
│       └── media-service/           API de subida + worker de procesamiento (MongoDB + Redis)
├── frontend/                        ← Angular 22
│   ├── proxy.conf.json              /api → gateway
│   ├── public/brand/                logos de El Urbano y Parche Pereirano
│   └── src/
│       ├── styles.scss              sistema de diseño (tokens de ambas marcas)
│       └── app/
│           ├── core/                modelos, auth, interceptores, guards, clientes de API
│           ├── shared/              componentes reutilizables (mapa, uploader, tarjetas…)
│           ├── layout/              marcos visuales de cada marca
│           └── features/            páginas: home, auth, urbano, parche, admin
├── images/                          logos originales
└── docs/                            esta documentación
```

### 3.1 Estructura interna de cada microservicio (capas DDD)

Todos los servicios de negocio siguen la misma plantilla:

```
services/<servicio>/
├── Dockerfile
├── package.json
└── src/
    ├── server.js            arranque: config → BD → migraciones/seed → contenedor DI → HTTP
    ├── app.js               construcción de la app Express (middlewares, rutas, errores)
    ├── container.js         Composition Root (Awilix): qué implementación satisface cada puerto
    ├── config.js            lectura tipada de variables de entorno
    ├── domain/              entidades, agregados, value objects, catálogos, puertos (sin dependencias técnicas)
    ├── application/         casos de uso / servicios de aplicación (orquestan el dominio)
    ├── infrastructure/      adaptadores: repositorios (SQL/Mongo), seguridad, colas, storage, seeds
    └── interfaces/http/     rutas Express + esquemas de validación (zod)
```

**Regla de dependencias**: `interfaces → application → domain ← infrastructure`.
El dominio no importa Express, mysql2, mongoose, BullMQ ni sharp. La infraestructura implementa los puertos que el dominio define y `container.js` los conecta.

---

## 4. Bounded contexts (DDD)

| Contexto | Servicio | Agregados / entidades | Value objects | BD |
|---|---|---|---|---|
| **Identidad y acceso** | identity-service | `User` (aggregate root, con roles y estado) | `Email` | MariaDB `identity_db` |
| **Noticias (El Urbano)** | news-service | `News` (DRAFT ⇄ PUBLISHED), `Category` | — | MariaDB `news_db` |
| **Parche Pereirano** | parche-service | `Place`, `ParcheEvent`, `WallPost`, `Profile`, `EntertainmentContent` | `GeoPoint`, `Rating` | MongoDB `parche_db` |
| **Medios** | media-service (+ worker) | `MediaAsset` (máquina de estados PENDING → PROCESSING → READY / FAILED) | — | MongoDB `media_db` |

**Lenguaje ubicuo** (se usa igual en código, API y UI): *noticia, categoría, destacada, borrador, publicada, sitio turístico, evento, evento oficial, muro, instantánea, calificación, perfil, parche, contenido de entretenimiento*.

**Relación entre contextos**
- *Identidad → resto*: el JWT lleva `sub`, `name`, `email`, `roles`. Es la única dependencia compartida.
- *Identidad → Parche*: el `Profile` de Parche es una **proyección local** del usuario; se crea la primera vez que la persona usa Parche (patrón *lazy projection*, funciona como capa anticorrupción).
- *Medios → resto*: los demás contextos solo guardan **URLs** de imágenes ya procesadas; no conocen archivos ni colas.

---

## 5. Stack y dependencias

### 5.1 Infraestructura

| Componente | Versión | Uso |
|---|---|---|
| Docker / Docker Compose | 29 / v5 (sirve cualquier v2+) | Contenedores y orquestación local |
| Node.js (imagen) | `node:24-alpine` (LTS) | Runtime de todos los servicios |
| MariaDB | 11.4 | BD relacional: identidad y noticias |
| MongoDB | 4.4 (configurable) | BD documental: Parche y medios |
| Redis | 7 | Broker de la cola de trabajos (BullMQ) |

### 5.2 Backend (paquetes npm)

| Paquete | Versión | Dónde | Para qué |
|---|---|---|---|
| `express` | ^5.3.0 | todos | Servidor HTTP. Express 5 propaga solo los errores de handlers `async` al manejador central |
| `awilix` | ^14.0.2 | servicios de negocio | **Contenedor de inyección de dependencias** (modo PROXY) |
| `zod` | ^4.6.7 | servicios de negocio | Validación de entrada con mensajes en español (`z.locales.es()`) |
| `jsonwebtoken` | ^9.0.3 | shared, identity | Emisión y verificación de JWT |
| `bcryptjs` | ^3.0.3 | identity | Hash de contraseñas |
| `mysql2` | ^3.27.0 | identity, news | Driver MariaDB (pool, transacciones) |
| `mongoose` | ^9.13.6 | parche, media | ODM MongoDB (esquemas, índices 2dsphere, agregaciones) |
| `bullmq` | ^6.9.0 | media | **Cola de trabajos** (productor y consumidor) sobre Redis |
| `ioredis` | ^6.2.0 | media | Cliente Redis que usa BullMQ |
| `multer` | ^2.5.0 | media | Recepción de archivos `multipart/form-data` |
| `sharp` | ^0.35.6 | media (worker) | Procesamiento de imágenes (rotación EXIF, redimensión, WebP) |
| `http-proxy-middleware` | ^4.2.2 | gateway | Proxy inverso hacia los microservicios (streaming) |
| `helmet` | ^9.0.0 | gateway | Cabeceras de seguridad HTTP |
| `cors` | ^2.8.6 | gateway | Política CORS |
| `express-rate-limit` | ^8.7.6 | gateway | Límite de peticiones (general y login/registro) |
| `@urbano/shared` | local (`file:../../shared`) | todos | Shared kernel (errores, auth, logger, utilidades) |

> `@urbano/shared` se instala con `npm install --install-links`: npm empaqueta la carpeta y la copia como un paquete normal, así cada imagen Docker es autocontenida.

### 5.3 Frontend

| Paquete | Versión | Para qué |
|---|---|---|
| `@angular/*` | ^22.3 | Framework (standalone, signals, control flow `@if/@for`, zoneless) |
| `rxjs` | ~7.8 | Flujos HTTP, polling del estado de las imágenes |
| `leaflet` + `@types/leaflet` | 1.9.4 | Mapas con OpenStreetMap (sin API key) |
| `typescript` | ~6.0 | Tipado estricto |
| `vitest` | ^5 | Pruebas unitarias (`ng test`) |

Fuentes (Google Fonts): *Bebas Neue* y *Oswald* (identidad de El Urbano), *Fredoka* y *Pacifico* (identidad de Parche), *Inter* (texto).

---

## 6. Patrones de diseño aplicados

| Patrón | Dónde | Qué resuelve |
|---|---|---|
| **Microservicios + Database per service** | `backend/services/*` | Cada contexto evoluciona, escala y se despliega por separado |
| **API Gateway** | `api-gateway` | Punto de entrada único, CORS/seguridad/rate limit en un solo lugar, el frontend no conoce la topología |
| **DDD táctico**: Aggregate Root, Entity, Value Object, Factory method | `*/src/domain` | Las reglas de negocio viven en el dominio (`User.create`, `News.publish`, `ParcheEvent.create`, `GeoPoint`, `Rating`) |
| **Ports & Adapters (hexagonal)** | `domain/ports.js` + `infrastructure/*` | El dominio define interfaces; MariaDB, Mongo, bcrypt, JWT, BullMQ, sharp y disco son adaptadores intercambiables |
| **Repository** | `infrastructure/repositories/*` | Aísla la persistencia y traduce filas/documentos a entidades |
| **Inyección de dependencias** | `container.js` (Awilix) · `inject()` en Angular | Las clases reciben sus dependencias por constructor; `container.js` es el **Composition Root** |
| **Worker (Productor/Consumidor)** | `media-service` + `media-worker` | Procesamiento de archivos fuera del ciclo de la petición HTTP (ver §7) |
| **Patrón de errores**: jerarquía + manejador central + *Chain of Responsibility* de mappers | `shared/src/errors.js`, `shared/src/http/*` | Un único contrato de error para toda la plataforma (ver §8) |
| **Strategy** | `WallService.targets` | Un mismo caso de uso de muro para sitios y eventos; cada destino aporta cómo buscarse y actualizar sus estadísticas |
| **CQRS ligero** | repositorios de news/parche | Los comandos trabajan con el agregado; las consultas devuelven *read models* planos (con JOIN de categoría, coordenadas en `{lat,lng}`) |
| **Proyección / capa anticorrupción** | `Profile.fromIdentity` | Parche tiene su propio modelo de perfil sin acoplarse a la tabla de usuarios |
| **Desnormalización controlada** | `WallPost.author`, `WallPost.target` | El muro se lee sin joins; al editar el perfil se actualiza la copia (`updateAuthorSnapshot`) |
| **Middleware chain** + **Correlation ID** | `requestId` en gateway y servicios | Cada petición lleva `x-request-id` y aparece en todos los logs y respuestas de error |
| **Retry** | `shared/src/utils/retry.js` | Los servicios esperan a que las BD estén listas al arrancar |
| **Migraciones versionadas** | `shared/src/db/sql-migrator.js` | El esquema SQL se crea/actualiza solo al arrancar, una vez por migración |
| **Frontend**: interceptores, guards funcionales, signals, lazy loading, componentes presentacionales | `frontend/src/app/core`, `shared` | Token y errores centralizados, rutas protegidas por rol, estado reactivo sin zone.js, carga diferida por página |

### 6.1 Inyección de dependencias en detalle

```js
// services/news-service/src/container.js  (Composition Root)
container.register({
  db: asValue(db),
  auth: asValue(createAuth({ secret: config.jwtSecret })),
  newsRepository: asClass(MariaDbNewsRepository).singleton(),   // adaptador
  categoryRepository: asClass(MariaDbCategoryRepository).singleton(),
  newsService: asClass(NewsService).singleton(),                // caso de uso
});

// services/news-service/src/application/news.service.js
class NewsService {
  constructor({ newsRepository, categoryRepository, auth, config }) { … } // recibe puertos, no implementaciones
}
```

- Cambiar MariaDB por PostgreSQL = escribir otro repositorio y cambiar **una línea** en `container.js`.
- En `media-service`, **API y worker comparten el mismo contenedor**. Awilix resuelve de forma perezosa: la API nunca instancia `sharp` ni el `Worker`, y el worker nunca instancia la cola productora.
- En Angular, los servicios `@Injectable({ providedIn: 'root' })` se obtienen con `inject()`. Los interceptores y guards también son funciones con `inject()`.

---

## 7. Patrón Worker: subida y procesamiento de imágenes

```mermaid
sequenceDiagram
    participant U as Frontend (ImageUpload)
    participant G as API Gateway
    participant API as media-service (API)
    participant Q as Redis (BullMQ)
    participant W as media-worker
    participant DB as MongoDB media_db
    participant FS as Volumen media_files

    U->>G: POST /api/media/upload (file, purpose)
    G->>API: proxy (streaming)
    API->>FS: guarda archivo crudo (raw/)
    API->>DB: MediaAsset { status: PENDING }
    API->>Q: add("process-image", { mediaId }, jobId = mediaId)
    API-->>U: 202 Accepted { id, status: PENDING }
    loop cada 700 ms
        U->>G: GET /api/media/:id
        G->>API: proxy
        API-->>U: { status }
    end
    Q->>W: entrega el trabajo
    W->>DB: status = PROCESSING
    W->>FS: sharp → large.webp (1600px) + thumb.webp (480px)
    W->>DB: status = READY + URLs
    W->>FS: borra el archivo crudo
    U->>G: GET /api/media/files/:id/large.webp
```

**Características**

- **Respuesta inmediata** (`202 Accepted`): el usuario no espera el procesamiento.
- **Reintentos con backoff exponencial**: `MEDIA_JOB_ATTEMPTS=3`, `MEDIA_JOB_BACKOFF_MS=2000`.
- **Idempotencia**: el `jobId` es el id del archivo (no se duplica) y el worker ignora assets que ya están `READY`.
- **Equivalente a dead-letter**: en el último intento fallido el asset queda `FAILED` con el motivo, y el frontend muestra el error.
- **Escalable**: `WORKER_CONCURRENCY` (imágenes en paralelo por worker) y `docker compose up -d --scale media-worker=3`.
- **Apagado ordenado**: ante `SIGTERM` el worker termina los trabajos en curso (`worker.close()`).
- **Validaciones**: JPG, PNG, WEBP o GIF; máximo `MAX_FILE_SIZE_MB` (8 MB). Los GIF animados se convierten a WebP animado.
- En la UI, el componente `ImageUpload` muestra los dos estados: *"Subiendo imagen…"* y *"Optimizando imagen… (un worker la está procesando)"*.

---

## 8. Patrón de errores

### 8.1 Backend

1. **Jerarquía de errores** (`shared/src/errors.js`). Cada clase conoce su status HTTP y un `code` estable:

| Clase | HTTP | `code` | Cuándo |
|---|---|---|---|
| `ValidationError` | 400 | `VALIDATION_ERROR` | Entrada inválida (zod), con `details` por campo |
| `UnauthorizedError` | 401 | `UNAUTHORIZED` | Sin token, token inválido o expirado, credenciales malas |
| `ForbiddenError` | 403 | `FORBIDDEN` | Sin el rol requerido / no es el autor |
| `NotFoundError` | 404 | `NOT_FOUND` | Recurso o ruta inexistente |
| `ConflictError` | 409 | `CONFLICT` | Correo duplicado, clave única |
| `PayloadTooLargeError` | 413 | `PAYLOAD_TOO_LARGE` | Archivo o JSON demasiado grande |
| `DomainError` | 422 | `BUSINESS_RULE_VIOLATION` | Regla de negocio violada (p. ej. evento en el pasado) |
| `ServiceUnavailableError` | 503 | `SERVICE_UNAVAILABLE` | BD/cola caída |
| *(cualquier otro)* | 500 | `INTERNAL_ERROR` | Bug: mensaje genérico al cliente y stack solo en el log |

2. **Cadena de mappers** (`error-mappers.js`): traducen errores técnicos a `AppError` (`ER_DUP_ENTRY` → 409, Mongo `11000` → 409, `CastError` → 404, `MulterError LIMIT_FILE_SIZE` → 413, JSON mal formado → 400…). Cada servicio registra los que le aplican.
3. **Manejador central** (`createErrorHandler`): es el último middleware. Normaliza, registra (`warn` para 4xx, `error` con stack para 5xx) y responde **siempre** con:

```json
{
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Los datos enviados no son válidos",
    "details": [{ "field": "email", "message": "El correo no es válido" }],
    "requestId": "e73a1fc9-7a83-4b53-82c6-a386415bcf08"
  }
}
```

4. El **gateway** responde `502 BAD_GATEWAY` con el mismo formato si un servicio no responde, y `429 TOO_MANY_REQUESTS` al superar el rate limit.

### 8.2 Frontend

- `ApiError` (`core/http/api-error.ts`) normaliza cualquier `HttpErrorResponse` al contrato anterior (incluido "sin conexión con el servidor").
- `errorInterceptor` centraliza la reacción: **401 con sesión** → cierra la sesión y lleva al login conservando la ruta; resto → *toast* con el mensaje del backend. Las peticiones marcadas con `SILENT_ERRORS` (p. ej. el polling de imágenes) no generan toast.
- Los formularios usan `err.fieldErrors()` para pintar el error junto a cada campo.

---

## 9. Seguridad y roles

- **Contraseñas**: bcrypt (10 rondas). Nunca se devuelve el hash (`User.toPublic()`).
- **JWT** HS256 con expiración configurable (`JWT_EXPIRES_IN`, por defecto 8 h). Claims: `sub`, `name`, `email`, `roles`.
- **Autorización** en cada servicio con `auth.authenticate()` y `auth.authorize(...roles)`. `SUPER_ADMIN` pasa cualquier verificación de rol.
- **Gateway**: `helmet`, CORS restringido a `CORS_ORIGINS`, rate limit general (600/min) y estricto en `/api/identity/auth` (30/min).
- **Validación** de toda entrada con zod. Las URLs de imágenes solo pueden ser `http(s)://` o rutas relativas.
- **Archivos**: lista blanca de tipos MIME y límite de tamaño. Los nombres en disco son UUID (nunca se usa el nombre original).
- **Videos**: solo se incrustan enlaces de YouTube validados (dominio `youtube-nocookie.com`).
- **Primer super admin**: se crea al arrancar si no existe ninguno (`SUPERADMIN_*`). **Cambiar la contraseña por defecto en producción.**

### 9.1 Matriz de permisos

| Acción | Visitante | USER | EDITOR_URBANO | EDITOR_PARCHE | SUPER_ADMIN |
|---|:-:|:-:|:-:|:-:|:-:|
| Leer noticias, sitios, eventos, muros, perfiles | ✅ | ✅ | ✅ | ✅ | ✅ |
| Registrarse / iniciar sesión | ✅ | — | — | — | — |
| Publicar instantánea en un muro | — | ✅ | ✅ | ✅ | ✅ |
| Crear evento (queda "oficial" si lo crea un editor de Parche o el admin) | — | ✅ | ✅ | ✅ | ✅ |
| Editar perfil propio | — | ✅ | ✅ | ✅ | ✅ |
| Crear / editar / publicar noticias propias | — | — | ✅ | — | ✅ (todas) |
| Publicar entretenimiento, crear/editar sitios turísticos | — | — | — | ✅ | ✅ |
| Eliminar evento | — | organizador | organizador | ✅ | ✅ |
| Borrar instantánea | — | autor | autor | autor | ✅ |
| Crear categorías de noticias | — | — | — | — | ✅ |
| Crear editores, asignar roles, activar/desactivar cuentas | — | — | — | — | ✅ |

---

## 10. Modelo de datos

### 10.1 MariaDB — `identity_db`

| Tabla | Campos principales |
|---|---|
| `users` | `id CHAR(36) PK`, `name`, `email UNIQUE`, `password_hash`, `status ENUM(ACTIVE,INACTIVE)`, `created_at`, `updated_at` |
| `roles` | `code PK` (SUPER_ADMIN, EDITOR_URBANO, EDITOR_PARCHE, USER), `description` |
| `user_roles` | `user_id FK`, `role_code FK`, `assigned_at` — PK compuesta (relación N:M) |
| `schema_migrations` | migraciones aplicadas |

### 10.2 MariaDB — `news_db`

| Tabla | Campos principales |
|---|---|
| `categories` | `id PK`, `name`, `slug UNIQUE`, `color`, `emoji` |
| `news` | `id CHAR(36) PK`, `slug UNIQUE`, `title`, `summary`, `body MEDIUMTEXT`, `cover_image_url`, `category_id FK`, `author_id`, `author_name`, `status ENUM(DRAFT,PUBLISHED)`, `featured`, `views`, `published_at`, `created_at`, `updated_at` — índice `(status, published_at)` |

Todas las fechas se guardan en **UTC**. El filtro "por día" se calcula en la zona editorial (`TIMEZONE_OFFSET=-05:00`, Colombia).

### 10.3 MongoDB — `parche_db`

| Colección | Documento (resumen) | Índices |
|---|---|---|
| `places` | `name, slug, description, category, address, municipality, location: GeoJSON Point, coverUrl, stats{ratingAvg, ratingCount, postsCount}, createdBy{id,name}` | `location: 2dsphere`, `slug` |
| `events` | `title, description, category, startsAt, endsAt, address, location: Point, coverUrl, organizer{id,name,avatarUrl}, official, stats` | `location: 2dsphere`, `startsAt`, `organizer.id` |
| `wallposts` | `target{type: PLACE/EVENT, id, name}, author{id,name,avatarUrl}, photoUrl, thumbUrl, comment, rating 1–5` | `(target.type, target.id, createdAt)`, `(author.id, createdAt)` |
| `profiles` | `userId UNIQUE, displayName, bio, avatarUrl, coverUrl, city` | `userId` |
| `contents` | `title, body, type (HISTORIA/MEME/VIDEO/PLAN), mediaUrl, thumbUrl, videoUrl, tags[], author` | `type` |

### 10.4 MongoDB — `media_db`

| Colección | Documento |
|---|---|
| `media_assets` | `_id (UUID), ownerId, originalName, mimeType, size, rawPath, purpose, status, attempts, variants{large, thumb}{url,width,height,size}, error, processedAt` |

---

## 11. API (a través del gateway `http://localhost:8080`)

### 11.1 Identidad — `/api/identity`

| Método | Ruta | Acceso | Descripción |
|---|---|---|---|
| POST | `/auth/register` | público | Crea cuenta con rol `USER` y devuelve sesión |
| POST | `/auth/login` | público | `{ token, expiresAt, user }` |
| GET | `/auth/me` | autenticado | Usuario actual |
| GET | `/users?q=&role=&status=&page=&limit=` | SUPER_ADMIN | Lista paginada |
| POST | `/users` | SUPER_ADMIN | Crea editor/usuario con roles |
| PATCH | `/users/:id/roles` | SUPER_ADMIN | Reemplaza los roles |
| PATCH | `/users/:id/status` | SUPER_ADMIN | `ACTIVE` / `INACTIVE` |
| GET | `/roles` | SUPER_ADMIN | Catálogo de roles |

### 11.2 El Urbano — `/api/urbano`

| Método | Ruta | Acceso | Descripción |
|---|---|---|---|
| GET | `/categories` | público | Categorías con conteo de publicadas |
| POST | `/categories` | SUPER_ADMIN | Nueva categoría |
| GET | `/news?date=AAAA-MM-DD&from=&to=&category=slug&q=&featured=true&page=&limit=` | público | Noticias publicadas filtradas |
| GET | `/news/:slug` | público | Detalle (incrementa lecturas) |
| GET | `/editor/news?status=` | EDITOR_URBANO | Mis noticias (el admin ve todas) |
| GET | `/editor/news/:id` | EDITOR_URBANO | Para editar |
| POST | `/editor/news` | EDITOR_URBANO | Crear (`status`: DRAFT/PUBLISHED) |
| PUT | `/editor/news/:id` | autor o admin | Editar |
| PATCH | `/editor/news/:id/status` | autor o admin | Publicar / despublicar |
| DELETE | `/editor/news/:id` | autor o admin | Eliminar |

### 11.3 Parche Pereirano — `/api/parche`

| Método | Ruta | Acceso | Descripción |
|---|---|---|---|
| GET | `/map` | público | Sitios + eventos próximos para el mapa |
| GET | `/contents?type=` · `/contents/:id` | público | Entretenimiento |
| POST · DELETE | `/contents` · `/contents/:id` | EDITOR_PARCHE | Publicar / eliminar |
| GET | `/places?category=&q=` · `/places/:id` | público | Sitios turísticos |
| POST · PUT · DELETE | `/places` · `/places/:id` | EDITOR_PARCHE | Gestión de sitios |
| GET | `/events?when=upcoming\|past\|all&category=` · `/events/:id` | público | Eventos |
| POST | `/events` | autenticado | Crear evento con ubicación |
| DELETE | `/events/:id` | organizador / editor / admin | Eliminar (y su muro) |
| GET · POST | `/places/:id/wall` · `/events/:id/wall` | público · autenticado | Muro: listar / publicar instantánea |
| DELETE | `/wall/:postId` | autor o admin | Borrar instantánea |
| GET · PUT | `/profiles/me` | autenticado | Mi perfil (se crea si no existe) / editar |
| GET | `/profiles/:userId` | público | Perfil, estadísticas, instantáneas y eventos |

### 11.4 Medios — `/api/media`

| Método | Ruta | Acceso | Descripción |
|---|---|---|---|
| POST | `/upload` (multipart: `file`, `purpose`) | autenticado | `202` + asset `PENDING` |
| GET | `/:id` | público | Estado del procesamiento y URLs |
| GET | `/files/:id/large.webp` · `/files/:id/thumb.webp` | público | Archivos procesados (caché 30 días) |

### 11.5 Salud

`GET /api/health` → estado agregado de los 4 servicios (incluye la conexión a cada BD y los contadores de la cola).

---

## 12. Frontend

### 12.1 Organización

| Carpeta | Contenido |
|---|---|
| `core/models.ts` | Tipos que reflejan los *read models* del backend |
| `core/auth/` | `AuthService` (sesión con signals + localStorage), `authInterceptor`, `authGuard`, `roleGuard(...)` |
| `core/http/` | `ApiError`, `errorInterceptor`, `SILENT_ERRORS` |
| `core/services/` | Un cliente por microservicio: `NewsApi`, `ParcheApi`, `MediaApi`, `UsersApi` |
| `core/catalogs.ts` | Etiquetas, emojis y colores de categorías, tipos y roles |
| `shared/` | `MapView` (Leaflet: lectura y selector), `ImageUpload` (subida + polling), `StarRating`, `Avatar`, `NewsCard`, `PlaceCard`, `EventCard`, `UserMenu`, `ToastContainer`, `TimeAgoPipe` |
| `layout/` | `UrbanoLayout` (oscuro, morado/rojo), `ParcheLayout` (cálido, amarillo/rojo), `PlatformHeader` |
| `features/` | Páginas por módulo, cargadas con *lazy loading* |

### 12.2 Rutas

| Ruta | Página | Protección |
|---|---|---|
| `/` | Inicio de la plataforma (acceso a ambas marcas) | — |
| `/login`, `/registro` | Autenticación (`?redirect=` vuelve a donde estaba) | — |
| `/urbano` | Portal de noticias: destacadas, filtros por día / rango / categoría / búsqueda (en la URL, compartibles) | — |
| `/urbano/noticia/:slug` | Detalle, compartir por WhatsApp, relacionadas | — |
| `/urbano/editor`, `/nueva`, `/:id` | Panel editorial | `EDITOR_URBANO` |
| `/parche` | Inicio: mapa, próximos eventos, entretenimiento, sitios | — |
| `/parche/sitios`, `/sitios/:id` | Sitios y detalle con mapa y muro | — |
| `/parche/sitios/nuevo` | Alta de sitio con selector en mapa | `EDITOR_PARCHE` |
| `/parche/eventos`, `/eventos/:id` | Eventos (próximos/pasados) y detalle con muro | — |
| `/parche/eventos/nuevo` | Crear evento con selector en mapa | autenticado |
| `/parche/contenido/nuevo` | Publicar entretenimiento | `EDITOR_PARCHE` |
| `/parche/perfil`, `/perfil/:userId` | Perfil tipo red social | propio: autenticado |
| `/admin/usuarios` | Gestión de usuarios y roles | `SUPER_ADMIN` |

### 12.3 Sistema de diseño

`src/styles.scss` define *tokens* (colores, radios, sombras, tipografías) y componentes base (botones, chips, tarjetas, formularios, tablas, toasts, mapa). Cada layout aplica `.theme-urbano` o `.theme-parche`, que redefinen `--brand`, `--brand-accent`, `--brand-heading`, etc. Así los componentes compartidos toman automáticamente los colores de la marca en la que se muestran.

| Token | El Urbano | Parche Pereirano |
|---|---|---|
| Primario | `#5B4BA0` (morado taza) | `#E3262E` (rojo corazón) |
| Acento | `#D7323F` (rojo) | `#F7C600` (amarillo) |
| Títulos | Oswald / Bebas Neue | Fredoka / Pacifico |

---

## 13. Ejecución

### 13.1 Requisitos

- Docker Desktop (con Docker Compose v2).
- Node.js 22.12+ o 24 (solo para el frontend en desarrollo).

### 13.2 Backend

```bash
cd backend
cp .env.example .env          # opcional: todo tiene valores por defecto
docker compose up -d --build  # primera vez: construye 6 imágenes
docker compose ps             # estado de los 9 contenedores
curl http://localhost:8080/api/health
```

Al arrancar por primera vez se crean las tablas, las categorías y **datos de demostración** (8 noticias, 6 sitios, 4 eventos, 4 contenidos). Se desactivan con `SEED_DEMO_DATA=false`.

**Credenciales iniciales**: `admin@elurbano.co` / `Admin123*` (SUPER_ADMIN + ambos editores).

### 13.3 Frontend

```bash
cd frontend
npm install
npm start          # ng serve → http://localhost:4200 (proxy /api → :8080)
npm test           # pruebas unitarias (Vitest)
npm run build      # build de producción en dist/
```

### 13.4 Comandos útiles

| Necesidad | Comando (en `backend/`) |
|---|---|
| Ver logs de un servicio | `docker compose logs -f news-service` |
| Ver el worker procesando | `docker compose logs -f media-worker` |
| Escalar workers | `docker compose up -d --scale media-worker=3` |
| Reconstruir tras cambiar código | `docker compose up -d --build <servicio>` |
| Apagar | `docker compose down` |
| Borrar **todos** los datos y empezar de cero | `docker compose down -v` |
| Conectarse a MariaDB | host `localhost:3307`, usuario `urbano` / `urbano_pass` |
| Conectarse a MongoDB | `mongodb://urbano:urbano_pass@localhost:27019/?authSource=admin` |

### 13.5 Variables de entorno principales

| Variable | Defecto | Descripción |
|---|---|---|
| `JWT_SECRET` | `cambia-este-secreto-en-produccion` | Secreto compartido de los JWT (**cambiar**) |
| `JWT_EXPIRES_IN` | `8h` | Duración de la sesión |
| `SUPERADMIN_EMAIL` / `SUPERADMIN_PASSWORD` | `admin@elurbano.co` / `Admin123*` | Primer super admin |
| `MONGO_IMAGE` | `mongo:4.4` | Usar `mongo:8` en CPUs con AVX |
| `MARIADB_HOST_PORT` / `MONGO_HOST_PORT` / `GATEWAY_PORT` | 3307 / 27019 / 8080 | Puertos en el host |
| `CORS_ORIGINS` | `http://localhost:4200` | Orígenes permitidos |
| `MAX_FILE_SIZE_MB` | 8 | Tamaño máximo de imagen |
| `WORKER_CONCURRENCY` | 2 | Imágenes en paralelo por worker |
| `SEED_DEMO_DATA` | `true` | Crear datos de demostración |
| `LOG_LEVEL` | `info` | `debug` / `info` / `warn` / `error` |

---

## 14. Limitaciones conocidas y siguientes pasos técnicos

- **Sin pruebas automatizadas de backend** todavía. Siguiente paso: pruebas unitarias de dominio y de casos de uso (con repositorios falsos inyectados, aprovechando la DI) y pruebas de integración por servicio.
- **Sin `package-lock.json` en los servicios**: las imágenes resuelven versiones con `^`. Conviene generar lockfiles para builds reproducibles.
- **Archivos en disco local** (volumen Docker). Para producción: adaptador S3/MinIO que implemente el mismo puerto `FileStorage`.
- **Comunicación entre servicios solo síncrona vía gateway**. Cuando se necesiten reacciones entre contextos (p. ej. notificar a los usuarios de un evento), publicar eventos de dominio en la misma infraestructura de Redis/BullMQ o en un broker dedicado.
- **Sin refresh tokens** ni recuperación de contraseña.
- **Frontend no dockerizado**: siguiente paso, un `Dockerfile` multi-stage (build de Angular + Nginx) y agregarlo al compose.
- **El cuerpo de las noticias es texto plano por párrafos**: se puede incorporar un editor enriquecido (Markdown o WYSIWYG) con sanitización.
- **Búsqueda simple** (`LIKE` / regex). Si el volumen crece: índices FULLTEXT (MariaDB) o índices de texto (Mongo).
