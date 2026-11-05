import { useCallback, useEffect, useState } from 'react';
import type { Project } from '../models/Project';
import type { IProjectRepository } from '../models/ports/IProjectRepository';

export function useProjectController(repository: IProjectRepository) {
  const [projects, setProjects] = useState<Project[]>([]);

  const loadProjects = useCallback(async () => {
    setProjects(await repository.list());
  }, [repository]);

  useEffect(() => {
    void loadProjects();
  }, [loadProjects]);

  const saveProject = async (project: Project) => {
    await repository.save(project);
    await loadProjects();
  };

  const deleteProject = async (id: string) => {
    await repository.delete(id);
    await loadProjects();
  };

  return { projects, loadProjects, saveProject, deleteProject };
}
