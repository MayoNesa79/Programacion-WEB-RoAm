import { fireEvent, render, screen } from '@testing-library/react';
import SlideRenderer from '../views/components/SlideRenderer';
import type { Project } from '../models/Project';

const project: Project = {
  id: 'p1', name: 'Demo', author: 'Ana', topic: 'Web', date: '2026-11-05',
  slides: [
    { id: 's0', type: 'title', title: 'Portada', subtitle: 'Bienvenidos' },
    { id: 's1', type: 'content', layout: 'text-and-image', title: 'Contenido', text: 'Texto', imageUrl: 'https://example.com/imagen.png' }
  ]
};

it('muestra portada sin header, footer ni número', () => {
  render(<SlideRenderer project={project} slide={project.slides[0]} number={0} />);
  expect(screen.getByRole('heading', { name: 'Portada' })).toBeTruthy();
  expect(screen.queryByText('Ana')).toBeNull();
  expect(screen.queryByText('0')).toBeNull();
});

it('muestra el layout combinado y los datos de desarrollo', () => {
  render(<SlideRenderer project={project} slide={project.slides[1]} number={1} />);
  expect(screen.getByText('Texto')).toBeTruthy();
  expect(screen.getByRole('img')).toBeTruthy();
  expect(screen.getByText('Ana')).toBeTruthy();
  expect(screen.getByText('Web')).toBeTruthy();
  expect(screen.getByText('1')).toBeTruthy();
});

it('avisa cuando la URL de imagen no se puede cargar', () => {
  render(<SlideRenderer project={project} slide={project.slides[1]} number={1} />);
  fireEvent.error(screen.getByRole('img'));
  expect(screen.getByRole('alert').textContent).toContain('No se pudo cargar la imagen');
});
