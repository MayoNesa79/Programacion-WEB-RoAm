import assert from 'node:assert/strict';
import { after, before, test } from 'node:test';
import { createApiServer } from './api.js';
import { createAuth } from './auth.js';

const documents = new Map();
const collection = {
  find: () => ({ toArray: async () => [...documents.values()].map(({ _id, ...project }) => project) }),
  findOne: async ({ _id }) => {
    const document = documents.get(_id);
    if (!document) return null;
    const { _id: ignored, ...project } = document;
    return project;
  },
  replaceOne: async ({ _id }, project) => { documents.set(_id, project); },
  deleteOne: async ({ _id }) => { documents.delete(_id); }
};
const auth = createAuth('demo', 'clave-de-prueba', 'secreto-de-prueba-largo');
const server = createApiServer(collection, 'https://slides.example', auth);
let base;
let headers;

before(async () => {
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  base = `http://127.0.0.1:${server.address().port}`;
  const response = await fetch(`${base}/api/login`, {
    method: 'POST', headers: { Origin: 'https://slides.example', 'Content-Type': 'application/json' },
    body: JSON.stringify({ username: 'demo', password: 'clave-de-prueba' })
  });
  headers = { Authorization: `Bearer ${(await response.json()).token}` };
});

after(async () => { await new Promise((resolve) => server.close(resolve)); });

test('guarda, consulta, lista y elimina un proyecto', async () => {
  const project = {
    id: 'p1', name: 'Prueba', author: '', topic: '', date: '2026-12-10',
    slides: [{ id: 's0', type: 'title', title: 'Prueba', subtitle: '' }]
  };
  const url = `${base}/api/projects/p1`;
  assert.equal((await fetch(url, { method: 'PUT', headers, body: JSON.stringify(project) })).status, 204);
  assert.deepEqual(await (await fetch(url, { headers })).json(), project);
  assert.deepEqual(await (await fetch(`${base}/api/projects`, { headers })).json(), [project]);
  assert.equal((await fetch(url, { method: 'DELETE', headers })).status, 204);
  assert.equal((await fetch(url, { headers })).status, 404);
});

test('rechaza proyectos inválidos y permite el origen configurado', async () => {
  const response = await fetch(`${base}/api/projects/p2`, {
    method: 'PUT', headers: { ...headers, Origin: 'https://slides.example' },
    body: JSON.stringify({ id: 'otro', slides: [] })
  });
  assert.equal(response.status, 400);
  assert.equal(response.headers.get('access-control-allow-origin'), 'https://slides.example');
  assert.equal((await fetch(`${base}/api/health`)).status, 200);
});

test('exige JWT y rechaza otros orígenes', async () => {
  assert.equal((await fetch(`${base}/api/projects`)).status, 401);
  assert.equal((await fetch(`${base}/api/projects`, {
    headers: { Authorization: 'Bearer incorrecto' }
  })).status, 401);
  assert.equal((await fetch(`${base}/api/projects`, {
    headers: { ...headers, Origin: 'https://otro.example' }
  })).status, 403);
  assert.equal((await fetch(`${base}/api/projects`, {
    method: 'OPTIONS', headers: { Origin: 'https://slides.example' }
  })).status, 204);
  assert.equal((await fetch(`${base}/api/projects`, {
    method: 'OPTIONS', headers: { Origin: 'https://otro.example' }
  })).status, 403);
  assert.equal((await fetch(`${base}/api/login`, {
    method: 'POST', body: JSON.stringify({ username: 'demo', password: 'incorrecta' })
  })).status, 401);
});
