import type { Project } from '../../models/Project';
import type { Slide } from '../../models/Slide';
import HeaderFooter from './HeaderFooter';
import LayoutTextOnly from './LayoutTextOnly';
import LayoutImageOnly from './LayoutImageOnly';
import LayoutTextAndImage from './LayoutTextAndImage';

interface Props { project: Project; slide: Slide; number: number; }

export default function SlideRenderer({ project, slide, number }: Props) {
  if (slide.type === 'title') {
    return <section className="slide slide-title" aria-label="Portada">
      <div className="slide-body"><h1>{slide.title}</h1><p>{slide.subtitle}</p></div>
    </section>;
  }

  return <section className="slide" aria-label={`Diapositiva ${number}`}>
    <HeaderFooter project={project} number={number} />
    <div className="slide-body">
      <h2>{slide.title}</h2>
      {slide.layout === 'text-only' && <LayoutTextOnly text={slide.text} />}
      {slide.layout === 'image-only' && <LayoutImageOnly imageUrl={slide.imageUrl} />}
      {slide.layout === 'text-and-image' && <LayoutTextAndImage text={slide.text} imageUrl={slide.imageUrl} />}
    </div>
  </section>;
}
