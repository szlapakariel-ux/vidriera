# Comunidad Privada

Red social privada y minimalista para compartir videos de tecnología con un
grupo cerrado de gente de confianza. Sin registro abierto: solo se entra con
un código de invitación generado por un admin.

## Stack

- **Next.js 14** (App Router, TypeScript) — frontend y backend en un solo proyecto
- **PostgreSQL + Prisma** — base de datos
- **Cloudinary** — almacenamiento y streaming optimizado de los videos
- **Sesiones propias con cookies firmadas (JWT / `jose`)** — sin dependencias de auth pesadas
- **Tailwind CSS** — diseño oscuro, mobile-first, estilo feed vertical (tipo TikTok)
- **Railway** — deploy

## Funcionalidad

- Alta solo por código de invitación (los genera cualquier admin desde `/admin/invites`)
- Feed vertical de videos con autoplay al hacer scroll (como TikTok)
- Likes y comentarios por video (el mecanismo de feedback del grupo)
- Subida de video directo a Cloudinary desde el navegador (con barra de progreso)
- Perfil por usuario con grilla de sus videos

## Setup local

1. **Instalar dependencias**

   ```bash
   npm install
   ```

2. **Base de datos**: levantá Postgres local con Docker (o usá cualquier Postgres que tengas):

   ```bash
   docker compose up -d
   ```

3. **Variables de entorno**: copiá `.env.example` a `.env` y completá los valores.

   ```bash
   cp .env.example .env
   ```

   - `DATABASE_URL`: si usaste el `docker compose` de arriba, es
     `postgresql://comunidad:comunidad@localhost:5432/comunidad`
   - `SESSION_SECRET`: generalo con `openssl rand -base64 32`
   - `CLOUDINARY_*`: creá una cuenta gratis en [cloudinary.com](https://cloudinary.com),
     y copiá **Cloud name**, **API Key** y **API Secret** desde el Dashboard.

4. **Migraciones + primer admin**:

   ```bash
   npx prisma migrate dev --name init
   npm run db:seed
   ```

   El seed crea el primer usuario admin (usuario/contraseña de `ADMIN_USERNAME`
   / `ADMIN_PASSWORD` en tu `.env`, o los genera random si no los seteaste) y
   un primer código de invitación. **Guardá esos datos**, se muestran una sola
   vez en la consola.

5. **Correr el proyecto**:

   ```bash
   npm run dev
   ```

   Entrá a `http://localhost:3000/login` con el usuario admin, o a
   `http://localhost:3000/register` con el código de invitación para crear
   otra cuenta.

## Cómo invitar gente

Como admin, entrá a `/admin/invites` (aparece un ítem "Invitar" en la barra
inferior) y generá un código. Pasáselo a la persona de confianza por el canal
que uses habitualmente (WhatsApp, Telegram, etc.) — ella lo usa una sola vez
en `/register`.

## Deploy en Railway

1. **Subí el código a GitHub** (este repo) y desde [railway.app](https://railway.app)
   creá un proyecto nuevo → "Deploy from GitHub repo".
2. **Agregá el plugin de PostgreSQL** dentro del mismo proyecto de Railway
   ("New" → "Database" → "PostgreSQL"). Railway te va a inyectar `DATABASE_URL`
   automáticamente si lo referenciás como variable compartida (o copiá el
   valor manualmente a las variables del servicio de la app).
3. **Variables de entorno del servicio** (Settings → Variables):
   - `DATABASE_URL` (de la base que agregaste)
   - `SESSION_SECRET` (un valor random largo)
   - `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET`
   - `NODE_ENV=production`
4. Railway detecta Next.js automáticamente (Nixpacks) y corre `npm install`,
   `npm run build` y `npm start`. El `start` ya incluye
   `prisma migrate deploy`, así que las migraciones se aplican solas en cada
   deploy.
5. **Primer admin en producción**: una vez que el deploy esté arriba, corré
   una sola vez desde la pestaña "Shell" del servicio en Railway (o con
   `railway run`):

   ```bash
   npm run db:seed
   ```

   Guardate el usuario/contraseña y el código de invitación que te muestra.

6. Railway te da un dominio `*.up.railway.app` gratuito; podés agregar un
   dominio propio desde Settings → Networking si querés.

## Notas de diseño

Todo el proyecto es mobile-first y pensado para consumirse como un feed
vertical de pantalla completa. El acceso es 100% cerrado: sin código de
invitación válido no se puede crear cuenta, y todas las rutas (excepto
`/login` y `/register`) requieren sesión — lo aplica `middleware.ts`.
