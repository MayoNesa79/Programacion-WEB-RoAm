import { useCallback, useEffect, useState } from 'react';
import type { Project } from '../models/Project';
import type { IProjectRepository } from '../models/ports/IProjectRepository';

export function useProjectController(repository: IProjectRepository, enabled = true) {
  const [projects, setProjects] = useState<Project[]>([]);
  const [loadError, setLoadError] = useState('');

  const loadProjects = useCallback(async () => {
    try {
      setProjects(await repository.list());
      setLoadError('');
    } catch {
      setLoadError('No se pudo conectar con la API de proyectos.');
    }
  }, [repository]);

  useEffect(() => {
    if (enabled) void loadProjects();
    else setProjects([]);
  }, [enabled, loadProjects]);

  const saveProject = async (project: Project) => {
    await repository.save(project);
    await loadProjects();
  };

  const deleteProject = async (id: string) => {
    await repository.delete(id);
    await loadProjects();
  };

  return { projects, loadError, loadProjects, saveProject, deleteProject };
}
