import type { Project } from '../models/Project';
import type { IProjectRepository } from '../models/ports/IProjectRepository';

export class ApiProjectRepository implements IProjectRepository {
  private readonly apiBase: string;

  constructor(url = '') {
    this.apiBase = url.trim().replace(/\/$/, '');
  }

  private async request<T>(path: string, options?: RequestInit): Promise<T> {
    const response = await fetch(`${this.apiBase}/api/projects${path}`, {
      ...options,
      headers: { 'Content-Type': 'application/json', ...options?.headers }
    });
    if (!response.ok) throw new Error(`Error de la API (${response.status})`);
    return response.status === 204 ? undefined as T : response.json() as Promise<T>;
  }

  list(): Promise<Project[]> {
    return this.request<Project[]>('');
  }

  async getById(id: string): Promise<Project | undefined> {
    const response = await fetch(`${this.apiBase}/api/projects/${encodeURIComponent(id)}`);
    if (response.status === 404) return undefined;
    if (!response.ok) throw new Error(`Error de la API (${response.status})`);
    return response.json() as Promise<Project>;
  }

  async save(project: Project): Promise<void> {
    await this.request<void>(`/${encodeURIComponent(project.id)}`, {
      method: 'PUT', body: JSON.stringify(project)
    });
  }

  async delete(id: string): Promise<void> {
    await this.request<void>(`/${encodeURIComponent(id)}`, { method: 'DELETE' });
  }
}
