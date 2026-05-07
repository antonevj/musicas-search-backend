**Objetivo**
Publicar este backend en una URL `https` para que la busqueda funcione desde:
- iPhone
- Android
- QR de mesas
- cualquier cliente fuera de esta PC

**Por que falla ahora**
La web publicada estaba intentando buscar en `http://localhost:8787`.
Eso solo existe en esta computadora.
Un celular nunca puede usar ese `localhost`.

**Backend a publicar**
Carpeta:
- `C:\xampp\htdocs\musicas\cliente_unico_firebase\search_backend`

Endpoint esperado:
- `GET /health`
- `GET /api/search?q=raul+alejandro`

**Variables de entorno**
- `YOUTUBE_API_KEYS`
  Usa las keys separadas por coma.
- `ALLOWED_ORIGINS`
  Debe incluir:
  - `https://musicas-avj.web.app`
  - `https://musicas-avj.firebaseapp.com`

Ejemplo:

```env
YOUTUBE_API_KEYS=KEY1,KEY2
ALLOWED_ORIGINS=https://musicas-avj.web.app,https://musicas-avj.firebaseapp.com
```

**Despues de publicar**
Edita este archivo:
- `C:\xampp\htdocs\musicas\cliente_unico_firebase\firebase_app\public\runtime-config.js`

Y coloca algo asi:

```js
window.__MUSICAS_SEARCH_API__ = "https://tu-backend-publico.onrender.com";
```

Luego publica otra vez Hosting.

**Resultado**
Con eso la busqueda funcionara desde QR y desde celulares, no solo desde esta PC.
