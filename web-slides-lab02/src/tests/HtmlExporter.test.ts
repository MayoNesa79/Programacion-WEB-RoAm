import { createStandaloneHtml, embedProjectImages } from '../infrastructure/HtmlExporter';
import type { Project } from '../models/Project';

it('genera un HTML autónomo con portada, contenido y datos escapados', () => {
  const project: Project = {
    id: 'p1', name: 'A & B', author: 'Ana', topic: 'Web', date: '2026-11-05',
    slides: [
      { id: 's0', type: 'title', title: '<Portada>', subtitle: '' },
      { id: 's1', type: 'content', layout: 'text-only', title: 'Contenido', text: '<script>alert(1)</script>', imageUrl: '' }
    ]
  };

  const html = createStandaloneHtml(project);
  expect(html).toContain('<title>A &amp; B</title>');
  expect(html).toContain('&lt;Portada&gt;');
  expect(html).toContain('&lt;script&gt;alert(1)&lt;/script&gt;');
  expect(html).toContain('<span>1</span>');
  expect(html).not.toContain('<script>alert(1)</script>');
});

const imageProject: Project = {
  id: 'p2', name: 'Fotos', author: '', topic: '', date: '',
  slides: [
    { id: 's0', type: 'title', title: 'Fotos', subtitle: '' },
    { id: 's1', type: 'content', layout: 'image-only', title: 'Imagen', text: '', imageUrl: 'https://example.com/foto.png' }
  ]
};

describe('imágenes del HTML autónomo', () => {
  const originalFetch = Object.getOwnPropertyDescriptor(globalThis, 'fetch');

  afterEach(() => {
    if (originalFetch) Object.defineProperty(globalThis, 'fetch', originalFetch);
    else Reflect.deleteProperty(globalThis, 'fetch');
  });

  it('incorpora la imagen como data URL', async () => {
    Object.defineProperty(globalThis, 'fetch', {
      configurable: true,
      value: jest.fn().mockResolvedValue({
        ok: true,
        blob: async () => new Blob(['imagen'], { type: 'image/png' })
      })
    });

    const embedded = await embedProjectImages(imageProject);
    const html = createStandaloneHtml(embedded);
    expect(html).toContain('src="data:image/png;base64,');
    expect(html).not.toContain('https://example.com/foto.png');
  });

  it('no exporta silenciosamente una imagen que el navegador no puede descargar', async () => {
    Object.defineProperty(globalThis, 'fetch', {
      configurable: true,
      value: jest.fn().mockRejectedValue(new Error('CORS'))
    });

    await expect(embedProjectImages(imageProject)).rejects.toThrow('No se pudo incluir una imagen');
    expect(() => createStandaloneHtml(imageProject)).toThrow('imágenes incorporadas');
  });
});
