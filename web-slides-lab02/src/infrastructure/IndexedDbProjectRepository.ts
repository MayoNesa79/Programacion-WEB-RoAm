import type { Project } from '../models/Project';
import type { IProjectRepository } from '../models/ports/IProjectRepository';

export class IndexedDbProjectRepository implements IProjectRepository {
  constructor(private readonly databaseName = 'web-slides-lab02') {}

  private open(): Promise<IDBDatabase> {
    return new Promise((resolve, reject) => {
      const request = indexedDB.open(this.databaseName, 1);

      request.onupgradeneeded = () => {
        request.result.createObjectStore('projects', { keyPath: 'id' });
      };
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
  }

  private async run<T>(
    mode: IDBTransactionMode,
    operation: (store: IDBObjectStore) => IDBRequest<T>
  ): Promise<T> {
    const database = await this.open();
    return new Promise((resolve, reject) => {
      const transaction = database.transaction('projects', mode);
      const request = operation(transaction.objectStore('projects'));
      let result: T;

      request.onsuccess = () => { result = request.result; };
      request.onerror = () => reject(request.error);
      transaction.oncomplete = () => {
        database.close();
        resolve(result);
      };
      transaction.onerror = () => {
        database.close();
        reject(transaction.error);
      };
    });
  }

  list(): Promise<Project[]> {
    return this.run('readonly', (store) => store.getAll() as IDBRequest<Project[]>);
  }

  getById(id: string): Promise<Project | undefined> {
    return this.run('readonly', (store) => store.get(id) as IDBRequest<Project | undefined>);
  }

  async save(project: Project): Promise<void> {
    await this.run('readwrite', (store) => store.put(project));
  }

  async delete(id: string): Promise<void> {
    await this.run('readwrite', (store) => store.delete(id));
  }
}
