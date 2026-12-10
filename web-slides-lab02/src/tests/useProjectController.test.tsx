import { act, renderHook, waitFor } from '@testing-library/react';
import { useProjectController } from '../controllers/useProjectController';
import type { Project } from '../models/Project';
import type { IProjectRepository } from '../models/ports/IProjectRepository';

const project: Project = {
  id: 'project-1',
  name: 'Presentación',
  author: 'Autor',
  topic: 'Tema',
  date: '2026-11-05',
  slides: []
};

function createRepository(): jest.Mocked<IProjectRepository> {
  return {
    list: jest.fn().mockResolvedValue([]),
    getById: jest.fn().mockResolvedValue(undefined),
    save: jest.fn().mockResolvedValue(undefined),
    delete: jest.fn().mockResolvedValue(undefined)
  };
}

describe('useProjectController', () => {
  it('muestra un aviso cuando no puede cargar la API', async () => {
    const repository = createRepository();
    repository.list.mockRejectedValue(new Error('sin conexión'));
    const { result } = renderHook(() => useProjectController(repository));

    await waitFor(() => expect(result.current.loadError).toContain('API de proyectos'));
    expect(result.current.projects).toEqual([]);
  });

  it('carga proyectos desde el repositorio al iniciar', async () => {
    const repository = createRepository();
    repository.list.mockResolvedValue([project]);

    const { result } = renderHook(() => useProjectController(repository));

    await waitFor(() => expect(result.current.projects).toEqual([project]));
    expect(repository.list).toHaveBeenCalledTimes(1);
  });

  it('guarda un proyecto y actualiza la lista', async () => {
    const repository = createRepository();
    const { result } = renderHook(() => useProjectController(repository));
    await waitFor(() => expect(repository.list).toHaveBeenCalledTimes(1));
    repository.list.mockResolvedValue([project]);

    await act(async () => result.current.saveProject(project));

    expect(repository.save).toHaveBeenCalledWith(project);
    expect(result.current.projects).toEqual([project]);
  });

  it('elimina un proyecto y actualiza la lista', async () => {
    const repository = createRepository();
    repository.list.mockResolvedValue([project]);
    const { result } = renderHook(() => useProjectController(repository));
    await waitFor(() => expect(result.current.projects).toEqual([project]));
    repository.list.mockResolvedValue([]);

    await act(async () => result.current.deleteProject(project.id));

    expect(repository.delete).toHaveBeenCalledWith(project.id);
    expect(result.current.projects).toEqual([]);
  });
});
