# Web Slides Lab02

La interfaz usa una API para guardar proyectos en MongoDB. La conexión a MongoDB existe solo en el servidor; nunca se coloca en el navegador ni en Git.

Versión publicada: [interfaz en Netlify](https://silver-concha-d353fe.netlify.app/) y [estado de la API en Render](https://web-slides-api.onrender.com/api/health).

## Acceso para la evaluación

Abre la interfaz publicada e inicia sesión con la cuenta de demostración:

- Usuario: `Usuario`
- Contraseña: `Password`

Esta cuenta es pública y permite probar la creación, edición y eliminación de proyectos.

## Desarrollo local

Se necesita Node.js 20.19 o posterior y una cuenta de MongoDB Atlas.

1. Crea un clúster y un usuario en MongoDB Atlas, y permite la conexión desde tu equipo.
2. En `server`, copia `.env.example` a `.env` y configura `MONGODB_URI`, `AUTH_USERNAME`, `AUTH_PASSWORD` y `JWT_SECRET`. No subas `.env` a Git.
3. En una terminal dentro de `server`, ejecuta `npm ci` y luego `npm run dev`.
4. En otra terminal, dentro de `web-slides-lab02`, ejecuta `npm ci` y `npm run dev`.

Vite envía las llamadas `/api` al servidor local del puerto 3001. `POST /api/login` comprueba la cuenta de demostración y devuelve un JWT válido durante una hora. Las rutas de proyectos exigen `Authorization: Bearer <token>`. `GET /api/health` queda público para comprobar el servicio. Al recargar la página hay que iniciar sesión de nuevo.

Para comprobar el proyecto, ejecuta `npm test` y `npm run build` en `web-slides-lab02`, y `npm test` en `server`.

## Publicación

1. En Render, crea un **Web Service** desde este repositorio. Usa `web-slides-lab02/server` como directorio raíz, `npm ci` como comando de compilación y `npm start` como comando de inicio.
2. Configura `MONGODB_URI`, `AUTH_USERNAME`, `AUTH_PASSWORD`, `JWT_SECRET` y `ALLOWED_ORIGIN` como variables privadas en Render. `ALLOWED_ORIGIN` debe ser la URL exacta de Netlify, sin barra final. Usa una contraseña y un secreto distintos. Atlas debe permitir conexiones desde Render.
3. Comprueba que `https://TU-SERVICIO.onrender.com/api/health` devuelva `{ "ok": true }`.
4. En Netlify, crea un sitio desde el mismo repositorio. Usa `web-slides-lab02` como directorio base, `npm ci && npm run build` como comando de compilación y `dist` como directorio de publicación. Configura `VITE_API_URL` con `https://TU-SERVICIO.onrender.com` y despliega la interfaz. El valor se incorpora durante la compilación.
5. Si cambias el dominio de Netlify, actualiza `ALLOWED_ORIGIN` en Render para que coincida exactamente con ese origen.

CORS permite el origen configurado en `ALLOWED_ORIGIN`; los demás orígenes del navegador reciben 403. CORS no bloquea clientes que no son navegadores: la protección de las rutas de proyectos es el JWT.

Los proyectos previamente guardados en IndexedDB no se transfieren automáticamente a MongoDB. El código antiguo de IndexedDB permanece en el repositorio como referencia del laboratorio, pero la aplicación ya no lo usa.
