import type { Project } from '../models/Project';
import type { Slide } from '../models/Slide';

export function useSlideController(
  projects: Project[],
  saveProject: (project: Project) => Promise<void>
) {
  const updateSlide = async (project: Project, slide: Slide) => {
    await saveProject({
      ...project,
      slides: project.slides.map((item) => item.id === slide.id ? slide : item)
    });
  };

  const addSlide = async (project: Project) => {
    const slide: Slide = {
      id: crypto.randomUUID(), type: 'content', layout: 'text-only',
      title: '', text: '', imageUrl: ''
    };
    await saveProject({ ...project, slides: [...project.slides, slide] });
    return slide.id;
  };

  const deleteSlide = async (project: Project, slideId: string) => {
    if (project.slides[0]?.id === slideId) return;
    await saveProject({ ...project, slides: project.slides.filter((slide) => slide.id !== slideId) });
  };

  const copySlideToProject = async (slide: Slide, targetId: string) => {
    const target = projects.find((project) => project.id === targetId);
    if (!target || slide.type === 'title') return;
    await saveProject({ ...target, slides: [...target.slides, { ...slide, id: crypto.randomUUID() }] });
  };

  const moveSlideToProject = async (source: Project, slide: Slide, targetId: string) => {
    const target = projects.find((project) => project.id === targetId);
    if (!target || target.id === source.id || slide.type === 'title') return;
    await saveProject({ ...target, slides: [...target.slides, { ...slide, id: crypto.randomUUID() }] });
    await deleteSlide(source, slide.id);
  };

  return { updateSlide, addSlide, deleteSlide, copySlideToProject, moveSlideToProject };
}
