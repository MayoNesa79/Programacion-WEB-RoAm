# Web Slides Lab02

La interfaz usa una API para guardar proyectos en MongoDB. La conexión a MongoDB existe solo en el servidor; nunca se coloca en el navegador ni en Git.

## Desarrollo local

1. Crea un clúster y un usuario en MongoDB Atlas, y permite la conexión desde tu equipo.
2. En `server`, copia `.env.example` a `.env` y reemplaza `MONGODB_URI` con tu cadena de conexión. No subas `.env` a Git.
3. En una terminal dentro de `server`, ejecuta `npm ci` y luego `npm run dev`.
4. En otra terminal, dentro de `web-slides-lab02`, ejecuta `npm ci` y `npm run dev`.

Vite envía las llamadas `/api` al servidor local del puerto 3001. La API ofrece `GET /api/health` y `GET`, `PUT`, `DELETE` en `/api/projects` y `/api/projects/:id` según corresponda.

## Publicación

1. En Render, crea un Blueprint con `render.yaml` y coloca `MONGODB_URI` como variable privada. Atlas debe permitir conexiones desde Render.
2. Comprueba que `https://TU-SERVICIO.onrender.com/api/health` devuelva `{ "ok": true }`.
3. En Netlify, configura `VITE_API_URL` con `https://TU-SERVICIO.onrender.com` y vuelve a desplegar la interfaz. El valor se incorpora durante la compilación.
4. Si cambias el dominio de Netlify, actualiza `ALLOWED_ORIGIN` en Render para que coincida exactamente con ese origen.

Los proyectos previamente guardados en IndexedDB no se transfieren automáticamente a MongoDB. El código antiguo de IndexedDB permanece en el repositorio como referencia del laboratorio, pero la aplicación ya no lo usa.
