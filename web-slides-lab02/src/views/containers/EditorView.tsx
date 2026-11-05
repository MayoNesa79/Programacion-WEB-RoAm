import { useEffect, useState } from 'react';
import type { Project } from '../../models/Project';
import type { Slide, SlideLayout } from '../../models/Slide';
import SlideRenderer from '../components/SlideRenderer';

interface Props {
  project: Project;
  projects: Project[];
  slideIndex: number;
  setSlideIndex: (index: number) => void;
  onSaveProject: (project: Project) => Promise<void>;
  onAddSlide: () => Promise<void>;
  onDeleteSlide: (id: string) => Promise<void>;
  onSaveSlide: (slide: Slide) => Promise<void>;
  onCopySlide: (slide: Slide, targetId: string) => Promise<void>;
  onMoveSlide: (slide: Slide, targetId: string) => Promise<void>;
}

export default function EditorView(props: Props) {
  const { project, projects, slideIndex, setSlideIndex } = props;
  const slide = project.slides[slideIndex];
  const [draft, setDraft] = useState<Slide>(slide);
  const [projectDraft, setProjectDraft] = useState({ author: project.author, topic: project.topic, date: project.date });
  const [dataSaved, setDataSaved] = useState(false);
  const [targetId, setTargetId] = useState('');
  useEffect(() => { setDraft(slide); }, [slide]);
  useEffect(() => { setProjectDraft({ author: project.author, topic: project.topic, date: project.date }); }, [project.author, project.topic, project.date]);
  useEffect(() => { setTargetId(''); setDataSaved(false); }, [project.id]);
  const otherProjects = projects.filter((item) => item.id !== project.id);

  const setField = (name: string, value: string) => {
    setDraft((previous) => ({ ...previous, [name]: value } as Slide));
  };

  return <div className="editor-layout">
    <aside className="w3-card w3-white panel">
      <h2>Diapositivas</h2>
      <div className="slide-list">
        {project.slides.map((item, index) =>
          <button key={item.id} className={`w3-button w3-border ${index === slideIndex ? 'w3-blue' : 'w3-white'}`}
            onClick={() => setSlideIndex(index)}>{index === 0 ? 'Portada' : `Diapositiva ${index}`}</button>)}
      </div>
      <button className="w3-button w3-blue w3-block" onClick={() => void props.onAddSlide()}>Agregar diapositiva</button>
    </aside>

    <div className="preview-area"><SlideRenderer project={project} slide={slide} number={slideIndex} /></div>

    <aside className="w3-card w3-white panel editor-form">
      <h2>Editar {slideIndex === 0 ? 'portada' : `diapositiva ${slideIndex}`}</h2>
      <label>Título<input className="w3-input w3-border" value={draft.title}
        onChange={(event) => setField('title', event.target.value)} /></label>
      {draft.type === 'title' ? <label>Subtítulo<input className="w3-input w3-border" value={draft.subtitle}
        onChange={(event) => setField('subtitle', event.target.value)} /></label> : <>
        <label>Formato<select className="w3-select w3-border" value={draft.layout}
          onChange={(event) => setField('layout', event.target.value as SlideLayout)}>
          <option value="text-only">Solo texto</option><option value="image-only">Solo imagen</option>
          <option value="text-and-image">Texto e imagen</option>
        </select></label>
        {draft.layout !== 'image-only' && <label>Texto<textarea className="w3-input w3-border" rows={5}
          value={draft.text} onChange={(event) => setField('text', event.target.value)} /></label>}
        {draft.layout !== 'text-only' && <label>URL de imagen<input className="w3-input w3-border" type="url"
          placeholder="https://sitio.com/imagen.jpg" value={draft.imageUrl}
          onChange={(event) => setField('imageUrl', event.target.value)} />
          <small>Usa la dirección directa de una imagen pública y pulsa Guardar diapositiva.</small>
        </label>}
      </>}
      <button className="w3-button w3-blue w3-block" onClick={() => void props.onSaveSlide(draft)}>Guardar diapositiva</button>
      {slideIndex > 0 && <>
        <button className="w3-button w3-light-grey w3-block" onClick={() => void props.onDeleteSlide(slide.id)}>Eliminar diapositiva</button>
        {otherProjects.length > 0 && <>
          <label>Proyecto destino<select className="w3-select w3-border" value={targetId}
            onChange={(event) => setTargetId(event.target.value)}>
            <option value="">Seleccionar proyecto</option>
            {otherProjects.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}
          </select></label>
          <button className="w3-button w3-light-grey w3-block" disabled={!targetId}
            onClick={() => void props.onCopySlide(slide, targetId)}>Copiar al proyecto</button>
          <button className="w3-button w3-light-grey w3-block" disabled={!targetId}
            onClick={() => void props.onMoveSlide(slide, targetId)}>Mover al proyecto</button>
        </>}
      </>}
      <h3>Datos del proyecto</h3>
      <p className="project-data-hint">Autor, tópico y fecha aparecen en las diapositivas de desarrollo.</p>
      {(['author', 'topic', 'date'] as const).map((field) => <label key={field}>
        {field === 'author' ? 'Autor' : field === 'topic' ? 'Tópico' : 'Fecha'}
        <input className="w3-input w3-border" type={field === 'date' ? 'date' : 'text'}
          value={projectDraft[field]} onChange={(event) => {
            setDataSaved(false);
            setProjectDraft((previous) => ({ ...previous, [field]: event.target.value }));
          }} />
      </label>)}
      <button className="w3-button w3-light-grey w3-block" onClick={async () => {
        try {
          await props.onSaveProject({ ...project, ...projectDraft });
          setDataSaved(true);
        } catch {
          setDataSaved(false);
        }
      }}>Guardar datos</button>
      {dataSaved && <p className="save-confirmation" role="status">Datos guardados</p>}
    </aside>
  </div>;
}
