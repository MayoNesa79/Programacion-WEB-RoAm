import { useEffect } from 'react';
import type { Project } from '../../models/Project';
import SlideRenderer from '../components/SlideRenderer';

interface Props { project: Project; slideIndex: number; setSlideIndex: (index: number) => void; onExit: () => void; }

export default function PresentationView({ project, slideIndex, setSlideIndex, onExit }: Props) {
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'ArrowRight') setSlideIndex(Math.min(slideIndex + 1, project.slides.length - 1));
      if (event.key === 'ArrowLeft') setSlideIndex(Math.max(slideIndex - 1, 0));
      if (event.key === 'Escape') onExit();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [slideIndex, project.slides.length, setSlideIndex, onExit]);

  return <div className="presentation-mode">
    <button className="w3-button w3-dark-grey exit-button" onClick={onExit}>Salir de presentación</button>
    <div className="screen-slide"><SlideRenderer project={project} slide={project.slides[slideIndex]} number={slideIndex} /></div>
    <div className="presentation-nav">
      <button className="w3-button w3-dark-grey" disabled={slideIndex === 0}
        onClick={() => setSlideIndex(slideIndex - 1)}>Anterior</button>
      <span>{slideIndex + 1} / {project.slides.length}</span>
      <button className="w3-button w3-dark-grey" disabled={slideIndex === project.slides.length - 1}
        onClick={() => setSlideIndex(slideIndex + 1)}>Siguiente</button>
    </div>
    <div className="print-slides">{project.slides.map((slide, index) =>
      <SlideRenderer key={slide.id} project={project} slide={slide} number={index} />)}</div>
  </div>;
}
