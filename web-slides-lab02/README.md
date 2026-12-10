# Web Slides Lab02

La interfaz usa una API para guardar proyectos en MongoDB. La conexión a MongoDB existe solo en el servidor; nunca se coloca en el navegador ni en Git.

## Desarrollo local

1. Crea un clúster y un usuario en MongoDB Atlas, y permite la conexión desde tu equipo.
2. En `server`, copia `.env.example` a `.env` y configura `MONGODB_URI`, `AUTH_USERNAME`, `AUTH_PASSWORD` y `JWT_SECRET`. No subas `.env` a Git.
3. En una terminal dentro de `server`, ejecuta `npm ci` y luego `npm run dev`.
4. En otra terminal, dentro de `web-slides-lab02`, ejecuta `npm ci` y `npm run dev`.

Vite envía las llamadas `/api` al servidor local del puerto 3001. `POST /api/login` comprueba la cuenta de demostración y devuelve un JWT válido durante una hora. Las rutas de proyectos exigen `Authorization: Bearer <token>`. `GET /api/health` queda público para comprobar el servicio. Al recargar la página hay que iniciar sesión de nuevo.

## Publicación

1. En Render, configura `MONGODB_URI`, `AUTH_USERNAME`, `AUTH_PASSWORD` y `JWT_SECRET` como variables privadas. Usa una contraseña y un secreto distintos. Atlas debe permitir conexiones desde Render.
2. Comprueba que `https://TU-SERVICIO.onrender.com/api/health` devuelva `{ "ok": true }`.
3. En Netlify, configura `VITE_API_URL` con `https://TU-SERVICIO.onrender.com` y vuelve a desplegar la interfaz. El valor se incorpora durante la compilación.
4. Si cambias el dominio de Netlify, actualiza `ALLOWED_ORIGIN` en Render para que coincida exactamente con ese origen.

CORS permite el origen configurado en `ALLOWED_ORIGIN`; los demás orígenes del navegador reciben 403. CORS no bloquea clientes que no son navegadores: la protección de las rutas de proyectos es el JWT.

Los proyectos previamente guardados en IndexedDB no se transfieren automáticamente a MongoDB. El código antiguo de IndexedDB permanece en el repositorio como referencia del laboratorio, pero la aplicación ya no lo usa.
