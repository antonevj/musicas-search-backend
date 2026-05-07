# Musicas Search Backend

Backend Node/Express para la busqueda de YouTube del sistema de mesas con QR.

## Para que sirve

Este servicio resuelve la parte que Firebase Hosting + Firestore no puede cubrir en plan Spark:

- buscar canciones en YouTube usando API keys del servidor
- responder a `admin.html` e `index.html`
- permitir que el sistema funcione desde celular, QR e internet

## Rutas

- `GET /health`
- `GET /api/search?q=raul+alejandro`

## Variables de entorno

```env
YOUTUBE_API_KEYS=KEY1,KEY2
ALLOWED_ORIGINS=https://musicas-avj.web.app,https://musicas-avj.firebaseapp.com
PORT=10000
```

## Local

```bash
npm install
npm start
```

## Deploy en Render

Este repo ya incluye `render.yaml`.

Pasos:

1. Subir esta carpeta a un repo de GitHub.
2. En Render, crear un Web Service desde ese repo.
3. Confirmar:
   - Build Command: `npm install`
   - Start Command: `npm start`
4. Agregar variables:
   - `YOUTUBE_API_KEYS`
   - `ALLOWED_ORIGINS`
5. Esperar la URL publica `https://...onrender.com`

## Conectar con Firebase Hosting

Despues del deploy, editar:

- `C:\xampp\htdocs\musicas\cliente_unico_firebase\firebase_app\public\runtime-config.js`

Y colocar:

```js
window.__MUSICAS_SEARCH_API__ = "https://TU-SERVICIO.onrender.com";
```

Luego volver a publicar Firebase Hosting.
