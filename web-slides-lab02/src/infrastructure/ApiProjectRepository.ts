import type { Project } from '../models/Project';
import type { IProjectRepository } from '../models/ports/IProjectRepository';

export class ApiProjectRepository implements IProjectRepository {
  private readonly apiBase: string;

  constructor(url = '', private readonly token = '') {
    this.apiBase = url.trim().replace(/\/$/, '');
  }

  private async request<T>(path: string, options?: RequestInit): Promise<T> {
    const response = await fetch(`${this.apiBase}/api/projects${path}`, {
      ...options,
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${this.token}`, ...options?.headers }
    });
    if (!response.ok) throw new Error(`Error de la API (${response.status})`);
    return response.status === 204 ? undefined as T : response.json() as Promise<T>;
  }

  list(): Promise<Project[]> {
    return this.request<Project[]>('');
  }

  async getById(id: string): Promise<Project | undefined> {
    const response = await fetch(`${this.apiBase}/api/projects/${encodeURIComponent(id)}`, {
      headers: { Authorization: `Bearer ${this.token}` }
    });
    if (response.status === 404) return undefined;
    if (!response.ok) throw new Error(`Error de la API (${response.status})`);
    return response.json() as Promise<Project>;
  }

  static async login(url: string, username: string, password: string): Promise<string> {
    const base = url.trim().replace(/\/$/, '');
    const response = await fetch(`${base}/api/login`, {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username, password })
    });
    if (!response.ok) throw new Error('Usuario o contraseña incorrectos.');
    return (await response.json() as { token: string }).token;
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
