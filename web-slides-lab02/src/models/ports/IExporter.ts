import type { Project } from '../Project';

export interface IExporter {
  export(project: Project): void;
}
