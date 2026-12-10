import { ApiProjectRepository } from '../infrastructure/ApiProjectRepository';
import type { Project } from '../models/Project';

const project: Project = {
  id: 'a/b', name: 'Prueba', author: '', topic: '', date: '', slides: []
};

describe('ApiProjectRepository', () => {
  const originalFetch = Object.getOwnPropertyDescriptor(globalThis, 'fetch');

  afterEach(() => {
    if (originalFetch) Object.defineProperty(globalThis, 'fetch', originalFetch);
    else Reflect.deleteProperty(globalThis, 'fetch');
  });

  it('consulta y guarda proyectos mediante la API', async () => {
    const fetchMock = jest.fn()
      .mockResolvedValueOnce({ ok: true, status: 200, json: async () => [project] })
      .mockResolvedValueOnce({ ok: true, status: 204 });
    Object.defineProperty(globalThis, 'fetch', { configurable: true, value: fetchMock });
    const repository = new ApiProjectRepository('https://api.example/', 'token-de-prueba');

    await expect(repository.list()).resolves.toEqual([project]);
    await repository.save(project);
    expect(fetchMock).toHaveBeenNthCalledWith(1, 'https://api.example/api/projects', expect.any(Object));
    expect(fetchMock.mock.calls[0][1].headers.Authorization).toBe('Bearer token-de-prueba');
    expect(fetchMock).toHaveBeenNthCalledWith(2, 'https://api.example/api/projects/a%2Fb',
      expect.objectContaining({ method: 'PUT', body: JSON.stringify(project) }));
  });

  it('obtiene un JWT mediante el inicio de sesión', async () => {
    const fetchMock = jest.fn().mockResolvedValue({
      ok: true, json: async () => ({ token: 'jwt-de-prueba' })
    });
    Object.defineProperty(globalThis, 'fetch', { configurable: true, value: fetchMock });
    await expect(ApiProjectRepository.login('https://api.example/', 'demo', 'clave'))
      .resolves.toBe('jwt-de-prueba');
    expect(fetchMock).toHaveBeenCalledWith('https://api.example/api/login', expect.objectContaining({
      method: 'POST', body: JSON.stringify({ username: 'demo', password: 'clave' })
    }));
  });

  it('informa fallos del servidor', async () => {
    Object.defineProperty(globalThis, 'fetch', {
      configurable: true, value: jest.fn().mockResolvedValue({ ok: false, status: 503 })
    });
    await expect(new ApiProjectRepository().list()).rejects.toThrow('503');
  });
});
