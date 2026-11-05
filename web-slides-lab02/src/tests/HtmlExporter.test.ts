import { createStandaloneHtml } from '../infrastructure/HtmlExporter';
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
