import { createServer } from 'node:http';

function isProject(value, id) {
  return value && typeof value === 'object' && !Array.isArray(value) &&
    value.id === id &&
    ['name', 'author', 'topic', 'date'].every((key) => typeof value[key] === 'string') &&
    Array.isArray(value.slides) && value.slides.every((slide) =>
      slide && typeof slide.id === 'string' && typeof slide.title === 'string' &&
      (slide.type === 'title' ? typeof slide.subtitle === 'string' :
        slide.type === 'content' && ['text-only', 'image-only', 'text-and-image'].includes(slide.layout) &&
        typeof slide.text === 'string' && typeof slide.imageUrl === 'string'));
}

async function readJson(request) {
  let body = '';
  for await (const chunk of request) {
    body += chunk;
    if (body.length > 5_000_000) throw new Error('Solicitud demasiado grande');
  }
  return JSON.parse(body);
}

export function createApiServer(collection, allowedOrigin = '', auth) {
  return createServer(async (request, response) => {
    const origin = request.headers.origin;
    if (origin && origin === allowedOrigin) {
      response.setHeader('Access-Control-Allow-Origin', origin);
      response.setHeader('Vary', 'Origin');
      response.setHeader('Access-Control-Allow-Methods', 'GET, PUT, DELETE, POST, OPTIONS');
      response.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
    }

    const send = (status, data) => {
      response.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8' });
      response.end(data === undefined ? '' : JSON.stringify(data));
    };

    if (origin && origin !== allowedOrigin) {
      send(403, { error: 'Origen no permitido' });
      return;
    }

    if (request.method === 'OPTIONS') {
      send(origin === allowedOrigin ? 204 : 403);
      return;
    }

    try {
      const url = new URL(request.url, 'http://localhost');
      if (url.pathname === '/api/health' && request.method === 'GET') {
        send(200, { ok: true });
        return;
      }
      if (url.pathname === '/api/login' && request.method === 'POST') {
        let credentials;
        try { credentials = await readJson(request); }
        catch { send(400, { error: 'JSON inválido o demasiado grande' }); return; }
        const token = auth.login(credentials?.username, credentials?.password);
        send(token ? 200 : 401, token ? { token } : { error: 'Credenciales incorrectas' });
        return;
      }
      const bearer = /^Bearer (.+)$/.exec(request.headers.authorization || '');
      if (!bearer || !auth.valid(bearer[1])) {
        send(401, { error: 'Se requiere un token válido' });
        return;
      }
      if (url.pathname === '/api/projects' && request.method === 'GET') {
        send(200, await collection.find({}, { projection: { _id: 0 } }).toArray());
        return;
      }
      const match = /^\/api\/projects\/([^/]+)$/.exec(url.pathname);
      if (!match) {
        send(404, { error: 'Ruta no encontrada' });
        return;
      }
      const id = decodeURIComponent(match[1]);
      if (request.method === 'GET') {
        const project = await collection.findOne({ _id: id }, { projection: { _id: 0 } });
        send(project ? 200 : 404, project ?? { error: 'Proyecto no encontrado' });
      } else if (request.method === 'PUT') {
        let project;
        try { project = await readJson(request); }
        catch { send(400, { error: 'JSON inválido o demasiado grande' }); return; }
        if (!isProject(project, id)) { send(400, { error: 'Proyecto inválido' }); return; }
        await collection.replaceOne({ _id: id }, { ...project, _id: id }, { upsert: true });
        send(204);
      } else if (request.method === 'DELETE') {
        await collection.deleteOne({ _id: id });
        send(204);
      } else {
        send(405, { error: 'Método no permitido' });
      }
    } catch (error) {
      console.error(error);
      send(500, { error: 'Error del servidor' });
    }
  });
}
