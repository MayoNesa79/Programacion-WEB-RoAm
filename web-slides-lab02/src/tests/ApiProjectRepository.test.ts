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
    const repository = new ApiProjectRepository('https://api.example/');

    await expect(repository.list()).resolves.toEqual([project]);
    await repository.save(project);
    expect(fetchMock).toHaveBeenNthCalledWith(1, 'https://api.example/api/projects', expect.any(Object));
    expect(fetchMock).toHaveBeenNthCalledWith(2, 'https://api.example/api/projects/a%2Fb',
      expect.objectContaining({ method: 'PUT', body: JSON.stringify(project) }));
  });

  it('informa fallos del servidor', async () => {
    Object.defineProperty(globalThis, 'fetch', {
      configurable: true, value: jest.fn().mockResolvedValue({ ok: false, status: 503 })
    });
    await expect(new ApiProjectRepository().list()).rejects.toThrow('503');
  });
});
