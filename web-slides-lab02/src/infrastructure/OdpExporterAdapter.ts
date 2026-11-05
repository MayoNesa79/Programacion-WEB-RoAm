import type { Project } from '../models/Project';
import type { IExporter } from '../models/ports/IExporter';

// Adaptador reservado para una fase futura.
export class OdpExporterAdapter implements IExporter {
  export(_project: Project): void {
    throw new Error('La exportación ODP aún no está disponible.');
  }
}
