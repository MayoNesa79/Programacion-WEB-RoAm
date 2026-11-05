/** @jest-environment node */
import 'fake-indexeddb/auto';
import { IndexedDbProjectRepository } from '../infrastructure/IndexedDbProjectRepository';
import type { Project } from '../models/Project';

describe('IndexedDbProjectRepository', () => {
  let repository: IndexedDbProjectRepository;

  beforeEach(() => {
    repository = new IndexedDbProjectRepository(`test-${Math.random()}`);
  });

  const project: Project = {
    id: 'project-1',
    name: 'Presentación',
    author: 'Autor',
    topic: 'Tema',
    date: '2026-10-29',
    slides: [{ id: 'slide-0', type: 'title', title: 'Portada', subtitle: '' }]
  };

  it('inicializa una base vacía', async () => {
    await expect(repository.list()).resolves.toEqual([]);
  });

  it('guarda y recupera un proyecto con sus slides', async () => {
    await repository.save(project);

    await expect(repository.getById(project.id)).resolves.toEqual(project);
    await expect(repository.list()).resolves.toEqual([project]);
  });

  it('actualiza un proyecto existente', async () => {
    await repository.save(project);
    await repository.save({ ...project, name: 'Actualizada' });

    await expect(repository.list()).resolves.toEqual([{ ...project, name: 'Actualizada' }]);
  });

  it('elimina un proyecto', async () => {
    await repository.save(project);
    await repository.delete(project.id);

    await expect(repository.getById(project.id)).resolves.toBeUndefined();
  });
});
