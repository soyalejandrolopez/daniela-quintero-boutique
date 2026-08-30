# 🛍️ Daniela Quintero Boutique — Tienda Virtual

Tienda virtual con **Nuxt.js 3 + API Hono + SQLite 3**, pensada como portafolio y tienda
funcional: los clientes eligen productos, arman su carrito y **finalizan el pedido por
WhatsApp**.

Catálogo real **CO 2026** (Colombia) con 66 productos de las líneas:

| Categoría | Líneas | Productos |
| --- | --- | --- |
| 💄 Belleza | Artistry™ Skin Nutrition, Signature Select, Ever Perfect, Go Vibrant | 30 |
| 🧺 Hogar | SA8™, L.O.C.™, Pursue™, DishDrops™, Accesorios | 15 |
| 🧖‍♀️ Cuidado Personal | Satinique™, Ertia™, Glister™, G&H™ | 21 |

## ✨ Funcionalidades

- **Página de aterrizaje** con héroe, categorías, productos destacados y cómo comprar.
- **Catálogo** con búsqueda, filtros por categoría/línea y ordenamiento por precio.
- **Vista de producto** con selector de cantidad, relacionados y compra directa por WhatsApp.
- **Carrito de compras** persistente (localStorage) con drawer deslizante.
- **Checkout por WhatsApp**: al finalizar se abre `wa.me` con el pedido formateado
  (productos, cantidades, total) y los datos del cliente. El pedido también se registra
  en el panel para seguimiento.
- **Botón flotante de WhatsApp** con mensaje de bienvenida configurable.
- **Autenticación de administrador** con JWT (httpOnly cookie, verificada en el servidor)
  y contraseñas cifradas (scrypt), con bloqueo ante fuerza bruta.
- **Panel de administración**: resumen con estadísticas, CRUD de productos (precio,
  categoría, emoji, degradado, imagen URL, destacado, activo), gestión de pedidos
  (estados: nuevo → en proceso → enviado → entregado / cancelado) y ajustes
  (número de WhatsApp, nombre de tienda, mensaje de bienvenida, cambio de contraseña).

## 🧱 Stack

- **Nuxt 3.21** (Vue 3, SSR) — frontend y servidor Nitro.
- **Hono 4.13** — API REST montada sobre Nitro (`server/hono.ts`).
- **SQLite 3**: `node:sqlite` en local/Node (sin dependencias nativas) y **Cloudflare D1**
  en producción (misma capa de datos asíncrona estilo D1). Requiere **Node ≥ 22.5**
  (probado con Node 25; despliegue con Node 24 LTS).
- **jose** — JWT para la sesión del administrador.
- Imágenes de producto: SVGs elegantes generados por categoría + opción de imagen URL.

## 🚀 Puesta en marcha (local)

```bash
npm install          # instala dependencias (postinstall: nuxt prepare)
npm run dev          # http://localhost:3000
```

Build de producción:

```bash
npm run build        # genera .output/
npm run preview      # sirve el build en http://localhost:3000
```

Regenerar las imágenes SVG de los productos del catálogo:

```bash
npm run generate:images
```

## ⚙️ Configuración (`.env`)

| Variable | Descripción | Default |
| --- | --- | --- |
| `NUXT_PUBLIC_WHATSAPP_NUMBER` | Número que recibe los pedidos (formato internacional, sin `+`). **Cámbialo por el tuyo.** | `573001234567` |
| `JWT_SECRET` | Secreto para firmar las sesiones. | valor de desarrollo |
| `ADMIN_USER` / `ADMIN_PASS` | Credenciales del administrador (solo se usan al sembrar la base). | `admin` / `admin123` |
| `DB_PATH` | Ruta del archivo SQLite. En local se usa `server/data/store.db`. En producción apunta al volumen (ver Despliegue). | automático |

> La base de datos se crea automáticamente en el primer arranque y se siembra con los 66
> productos y el usuario admin. Está excluida de git (`.gitignore`).
> Para reiniciar desde cero: borra `server/data/store.db*`.

El número de WhatsApp, el nombre de la tienda y el mensaje de bienvenida también se pueden
editar desde **Admin → Ajustes** (se guardan en la base de datos y tienen prioridad sobre
el `.env`).

## 🔐 Acceso al panel

1. Ve a `http://localhost:3000/login`.
2. Ingresa con `admin` / `admin123` (cámbiala en **Ajustes**).

## ☁️ Despliegue en Cloudflare (recomendado)

La tienda está preparada para correr **100% en Cloudflare**: frontend + API en **Cloudflare
Pages** (Worker) y la base de datos en **Cloudflare D1** (SQLite serverless, sin archivos
locales). **HTTPS es automático y gratuito** en `*.pages.dev` y en dominios propios.

Ya desplegada en: **https://daniela-quintero-boutique.pages.dev**

### Comandos

```bash
npm run build:cf     # build con preset cloudflare-pages (genera dist/)
npm run cf:migrate   # aplica migrations/ a la base D1 remota
npm run cf:deploy    # sube dist/ a Cloudflare Pages
```

### Primer despliegue (ya hecho, referencia)

```bash
# 1. Crear la base D1 (una sola vez) y anotar el database_id
npx wrangler d1 create dq-boutique

# 2. Poner ese id en wrangler.toml → [[d1_databases]]

# 3. Aplicar la migración inicial (schema + 66 productos + admin)
npx wrangler d1 migrations apply dq-boutique --remote

# 4. Build + crear proyecto Pages + desplegar
npm run build:cf
npx wrangler pages project create daniela-quintero-boutique --production-branch main
npm run cf:deploy

# 5. Secret de sesión (requiere redeploy para tomar efecto)
echo 'TU-SECRETO-LARGO' | npx wrangler pages secret put JWT_SECRET --project-name daniela-quintero-boutique
```

### Cómo funciona la base de datos

- **En Cloudflare**: el worker recibe el binding D1 como `c.env.DB`. La capa de datos
  (`server/db.ts`) es 100% asíncrona y usa la misma API estilo D1
  (`prepare().bind().all()/first()/run()`).
- **En local**: `server/db-local.ts` emula esa API sobre `node:sqlite` y aplica la **misma
  migración SQL** (`migrations/0001_init.sql`), así `npm run dev` sigue funcionando igual.
- **Migraciones**: `scripts/generate-migration.mjs` regenera `migrations/0001_init.sql`
  desde `server/data/seed.json` (y el hash PBKDF2 del admin). Edita el catálogo en
  `seed.json` y ejecuta `npm run generate:migration` para recrearla.
- **Admin**: se siembra con `ADMIN_USER`/`ADMIN_PASS` (por defecto `admin`/`admin123`).
  Cámbiala desde el panel (Ajustes → Cambiar contraseña) tras el primer ingreso.

### Variables en Cloudflare

| Variable | Tipo | Descripción |
| --- | --- | --- |
| `JWT_SECRET` | **secret** | Secreto de sesión (obligatorio en producción) |
| `NUXT_PUBLIC_WHATSAPP_NUMBER` | variable | Número de WhatsApp (build-time) |

> ⚠️ `JWT_SECRET` se lee en runtime desde el env del worker; tras crearlo/actualizarlo,
> haz un redeploy para que el nuevo deployment lo incluya.

## 🌐 Despliegue alternativo (Railway / Render)

Requiere un runtime **Node con sistema de archivos persistente** porque la base SQLite es
un archivo. **HTTPS es automático** en ambas plataformas (certificados incluidos en el
dominio `*.up.railway.app` / `*.onrender.com`, y también en dominios propios).

El proyecto ya incluye:

- `render.yaml` — blueprint de Render con disco persistente y health check.
- `railway.json` — configuración de Railway (build, start, healthcheck).
- `engines` (`>=22.5.0`) y `.node-version` (`24`) — versión de Node con `node:sqlite`.
- `/api/health` — endpoint de salud para los health checks.

Comandos usados por ambas plataformas:

```bash
# Build
npm install && npm run build
# Start
npm run preview
```

### 🔴 Render (recomendado si quieres un plan gratuito para probar)

1. Sube el proyecto a un repositorio en **GitHub** (`git init`, `git add .`, `git commit`).
2. En Render: **New → Blueprint** → conecta el repo. Render detecta `render.yaml` y crea el
   servicio, el disco `/var/data` (1 GB) y las variables.
3. ⚠️ **El disco persistente requiere plan de pago (Starter o superior)**. En el plan
   gratuito el sistema de archivos es efímero: la base se recrea y pierde los pedidos en
   cada reinicio. Para datos reales, sube a Starter (~7 USD/mes).
4. Completa las variables en el dashboard del servicio (las marcadas como secretas):
   - `NUXT_PUBLIC_WHATSAPP_NUMBER` → tu número real (ej: `573001234567`)
   - `JWT_SECRET` → un secreto largo (usa "Generate value")
   - `ADMIN_PASS` → contraseña segura del panel
   - `ADMIN_USER` → `admin` (ya viene configurada)
   - `DB_PATH` → `/var/data/store.db` (ya viene configurada)
5. El deploy arranca solo. La primera vez crea la base en el disco con los 66 productos.
6. Revisa `https://TU-SERVICIO.onrender.com/api/health` → `{"ok":true}`.

### 🔵 Railway

1. Crea un proyecto y un **nuevo servicio desde GitHub** (o usa la CLI: `railway up`).
   Railway detecta `railway.json` (builder Nixpacks, `startCommand: npm run preview`).
2. **Crea un volumen** (Service → Volumes → New Volume) montado en `/data`, tamaño 1 GB.
3. En **Variables**:
   - `DB_PATH` → `/data/store.db`
   - `NUXT_PUBLIC_WHATSAPP_NUMBER` → tu número real
   - `JWT_SECRET` → secreto largo
   - `ADMIN_USER` → `admin`
   - `ADMIN_PASS` → contraseña segura
   - `NODE_ENV` → `production` (Railway suele ponerlo solo)
4. El healthcheck `/api/health` ya está configurado en `railway.json`.
5. Primer deploy: crea la base en el volumen con los 66 productos.

> 💡 Railway maneja el `PORT` automáticamente y el servidor Nitro lo respeta.

### ✅ Checklist post-despliegue

1. Visita `https://tu-dominio/api/health` → debe responder `{"ok":true}`.
2. Entra a `/login` con `admin` + tu `ADMIN_PASS`.
3. Cambia la contraseña desde **Ajustes** y verifica el número de WhatsApp.
4. Haz un pedido de prueba desde `/productos` y confirma que llega a tu WhatsApp.
5. Verifica que el pedido aparece en **Admin → Pedidos**.
6. Confirma que la base persiste: haz un pedido, espera un redeploy/restart y comprueba
   que el pedido sigue en el panel.

### Notas importantes

- **Una sola instancia**: SQLite en un volumen compartido no soporta escritura concurrente
  desde varias instancias. Mantén 1 réplica.
- **Backups**: el volumen persiste entre deploys, pero no es un backup. Descarga
  periódicamente `store.db` (desde Ajustes → "Backup de base" no existe aún; usa la
  terminal del servicio o un cron con `sqlite3 .backup`).
- **Credenciales**: si no defines `ADMIN_PASS`/`JWT_SECRET` en producción, la app usa los
  valores por defecto (`admin123` / secreto de desarrollo) y lo advierte en los logs.
  Defínelos siempre.
- **Dominio propio**: ambas plataformas generan el certificado HTTPS automáticamente al
  conectar tu dominio en el dashboard.

## 🗂️ Estructura

```
server/
  hono.ts            # Aplicación Hono completa (basePath /api, asíncrona)
  db.ts              # Capa de datos estilo D1 (Cloudflare D1 o adaptador local)
  db-local.ts        # Adaptador local: emula D1 sobre node:sqlite (solo dev)
  api/[...].ts       # Monta Hono como handler de Nitro (web handler + env CF)
  data/seed.json     # Los 66 productos del catálogo CO 2026
migrations/
  0001_init.sql      # Migración inicial (schema + catálogo + admin)
wrangler.toml        # Config Cloudflare (binding D1, Pages)
scripts/
  generate-images.mjs     # Genera las SVGs de productos
  generate-migration.mjs  # Regenera migrations/0001_init.sql desde seed.json
pages/
  index.vue          # Landing
  productos.vue      # Catálogo con filtros
  producto/[slug].vue# Detalle de producto
  carrito.vue        # Checkout por WhatsApp
  login.vue          # Acceso admin
  admin/…            # Dashboard, productos, pedidos, ajustes
components/          # Header, footer, cards, drawer, botón WhatsApp, etc.
composables/         # useCart, useAuth, useStoreSettings, useToast
scripts/generate-images.mjs  # Genera las SVGs de productos
render.yaml          # Blueprint de Render (disco + healthcheck)
railway.json         # Configuración de Railway
```

## 📡 API

| Método | Ruta | Descripción |
| --- | --- | --- |
| GET | `/api/products` | Lista (filtros: `q`, `category`, `line`, `featured`, `sort`, `limit`, `offset`) |
| GET | `/api/products/:slug` | Detalle público |
| GET | `/api/categories` | Categorías con conteos y líneas |
| GET | `/api/settings/public` | Número de WhatsApp, nombre y mensaje (para el cliente) |
| POST | `/api/orders` | Registra un pedido (nombre, teléfono, items) |
| POST | `/api/auth/login` · `/logout` · GET `/api/auth/me` | Sesión admin (JWT en cookie) |
| GET | `/api/admin/stats` | Estadísticas del panel |
| GET/POST/PUT/DELETE | `/api/admin/products[/:id]` | CRUD de productos (protegido) |
| GET/PATCH | `/api/admin/orders[/:id]` | Pedidos y cambio de estado (protegido) |
| GET/PUT | `/api/admin/settings` · POST `/api/admin/password` | Ajustes (protegido) |

## 🩹 Solución de problemas

**Error `Failed to resolve import "#app-manifest"` al correr `npm run dev`**

Se produce cuando se instala una versión de Vite 8, que no es compatible con Nuxt 3.21.
El proyecto ya fija `"overrides": { "vite": "7.3.6" }` en `package.json`; si el error
aparece igual, ejecuta:

```bash
rm -rf node_modules .nuxt .output node_modules/.vite
npm install
npm run dev
```
