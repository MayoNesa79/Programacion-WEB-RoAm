/** @jest-environment node */
import { useSlideController } from '../controllers/useSlideController';
import type { Project } from '../models/Project';

const source: Project = {
  id: 'a', name: 'A', author: '', topic: '', date: '',
  slides: [
    { id: 'cover-a', type: 'title', title: 'A', subtitle: '' },
    { id: 'slide-a', type: 'content', layout: 'text-only', title: 'Texto', text: 'Hola', imageUrl: '' }
  ]
};
const target: Project = {
  id: 'b', name: 'B', author: '', topic: '', date: '',
  slides: [{ id: 'cover-b', type: 'title', title: 'B', subtitle: '' }]
};

it('copia una diapositiva al destino con un identificador nuevo', async () => {
  const saveProject = jest.fn<Promise<void>, [Project]>().mockResolvedValue();
  const controller = useSlideController([source, target], saveProject);

  await controller.copySlideToProject(source.slides[1], target.id);

  expect(saveProject).toHaveBeenCalledTimes(1);
  const updatedTarget = saveProject.mock.calls[0][0];
  expect(updatedTarget.id).toBe(target.id);
  expect(updatedTarget.slides).toHaveLength(2);
  expect(updatedTarget.slides[1]).toMatchObject({ title: 'Texto', text: 'Hola' });
  expect(updatedTarget.slides[1].id).not.toBe('slide-a');
});

it('mueve una diapositiva: primero la guarda en destino y luego la quita del origen', async () => {
  const saveProject = jest.fn<Promise<void>, [Project]>().mockResolvedValue();
  const controller = useSlideController([source, target], saveProject);

  await controller.moveSlideToProject(source, source.slides[1], target.id);

  expect(saveProject).toHaveBeenCalledTimes(2);
  expect(saveProject.mock.calls[0][0].slides).toHaveLength(2);
  expect(saveProject.mock.calls[1][0].slides).toEqual([source.slides[0]]);
});

it('protege la portada al copiar o mover', async () => {
  const saveProject = jest.fn<Promise<void>, [Project]>().mockResolvedValue();
  const controller = useSlideController([source, target], saveProject);

  await controller.copySlideToProject(source.slides[0], target.id);
  await controller.moveSlideToProject(source, source.slides[0], target.id);

  expect(saveProject).not.toHaveBeenCalled();
});
