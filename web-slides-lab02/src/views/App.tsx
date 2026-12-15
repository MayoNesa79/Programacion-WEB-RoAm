import { useEffect, useMemo, useState } from 'react';
import { useProjectController } from '../controllers/useProjectController';
import { useSlideController } from '../controllers/useSlideController';
import { downloadHtml } from '../infrastructure/HtmlExporter';
import { ApiProjectRepository } from '../infrastructure/ApiProjectRepository';
import type { Project } from '../models/Project';
import EditorView from './containers/EditorView';
import PresentationView from './containers/PresentationView';
import './styles.css';

export default function App() {
  const [token, setToken] = useState('');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [loginError, setLoginError] = useState('');
  const repository = useMemo(() => new ApiProjectRepository(import.meta.env.VITE_API_URL, token), [token]);
  const { projects, loadError, saveProject, deleteProject } = useProjectController(repository, Boolean(token));
  const { updateSlide, addSlide, deleteSlide, copySlideToProject, moveSlideToProject } =
    useSlideController(projects, saveProject);
  const [projectId, setProjectId] = useState('');
  const [slideIndex, setSlideIndex] = useState(0);
  const [isPresentation, setIsPresentation] = useState(false);
  const [newName, setNewName] = useState('');
  const [error, setError] = useState('');
  const project = projects.find((item) => item.id === projectId);

  const login = async () => {
    try {
      setLoginError('');
      const received = await ApiProjectRepository.login(import.meta.env.VITE_API_URL || '', username, password);
      setToken(received);
      setPassword('');
    } catch {
      setLoginError('No se pudo iniciar sesión. Revisa tus datos.');
    }
  };

  useEffect(() => {
    const onFullscreenChange = () => {
      if (!document.fullscreenElement) setIsPresentation(false);
    };
    document.addEventListener('fullscreenchange', onFullscreenChange);
    return () => document.removeEventListener('fullscreenchange', onFullscreenChange);
  }, []);

  const run = async (action: () => Promise<void>) => {
    try { setError(''); await action(); }
    catch { setError('No se pudo guardar el cambio.'); }
  };

  const createProject = async () => {
    const name = newName.trim();
    if (!name) return;
    const id = crypto.randomUUID();
    const created: Project = {
      id, name, author: '', topic: '', date: new Date().toISOString().slice(0, 10),
      slides: [{ id: crypto.randomUUID(), type: 'title', title: name, subtitle: '' }]
    };
    await run(async () => { await saveProject(created); setProjectId(id); setSlideIndex(0); setNewName(''); });
  };

  const removeProject = async () => {
    if (!project) return;
    await run(async () => { await deleteProject(project.id); setProjectId(''); setSlideIndex(0); });
  };

  const printProject = () => {
    if (!project) return;
    setIsPresentation(true);
    window.setTimeout(() => window.print(), 0);
  };

  const startPresentation = async () => {
    try {
      setError('');
      await document.documentElement.requestFullscreen();
      setIsPresentation(true);
    } catch {
      setError('El navegador no pudo abrir la presentación en pantalla completa.');
    }
  };

  const stopPresentation = () => {
    if (document.fullscreenElement) void document.exitFullscreen();
    setIsPresentation(false);
  };

  const exportHtml = async () => {
    if (!project) return;
    try {
      setError('');
      await downloadHtml(project);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'No se pudo exportar el HTML.');
    }
  };

  if (project && isPresentation) {
    return <PresentationView project={project} slideIndex={slideIndex}
      setSlideIndex={setSlideIndex} onExit={stopPresentation} />;
  }

  if (!token) {
    return <main className="login-screen">
      <div className="login-layout">
        <section className="login-welcome">
          <span className="login-brand">Web Slides</span>
          <h1>Tus ideas, en diapositivas.</h1>
          <p>Crea, organiza y presenta tus proyectos desde un editor sencillo.</p>
          <div className="login-preview" aria-hidden="true"><span /><span /><span /></div>
        </section>
        <form className="login-card w3-white" onSubmit={(event) => { event.preventDefault(); void login(); }}>
          <h2>Iniciar sesión</h2>
          <p>Accede a tus presentaciones.</p>
          <label htmlFor="username">Usuario</label>
          <input id="username" className="w3-input w3-border" value={username}
            onChange={(event) => setUsername(event.target.value)} required />
          <label htmlFor="password">Contraseña</label>
          <input id="password" type="password" className="w3-input w3-border" value={password}
            onChange={(event) => setPassword(event.target.value)} required />
          {loginError && <p className="w3-panel w3-pale-red" role="alert">{loginError}</p>}
          <button className="w3-button w3-blue w3-block" type="submit">Entrar</button>
        </form>
      </div>
    </main>;
  }

  return <main className="app-shell">
    <header className="app-header">
      <div className="app-topbar">
        <div><h1>Web Slides</h1><span>Editor de presentaciones</span></div>
        <button className="w3-button logout-button" onClick={() => {
          setToken(''); setProjectId(''); setUsername('');
        }}>Cerrar sesión</button>
      </div>
    </header>
    <div className="workspace-toolbar">
      <div className="project-bar">
        <span className="workspace-label">Proyecto</span>
        <select className="w3-select w3-border" aria-label="Proyecto" value={projectId}
          onChange={(event) => { setProjectId(event.target.value); setSlideIndex(0); }}>
          <option value="">Seleccionar proyecto</option>
          {projects.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}
        </select>
        <div className="create-project">
          <input className="w3-input w3-border" aria-label="Nombre del nuevo proyecto"
            placeholder="Nombre de nueva presentación" value={newName}
            onChange={(event) => setNewName(event.target.value)}
            onKeyDown={(event) => { if (event.key === 'Enter') void createProject(); }} />
          <button className="w3-button w3-blue" onClick={() => void createProject()}>Crear</button>
        </div>
        {project && <button className="w3-button delete-project" onClick={() => void removeProject()}>Eliminar proyecto</button>}
      </div>
    </div>
    {(error || loadError) && <p className="w3-panel w3-pale-red" role="alert">{error || loadError}</p>}
    {project ? <>
      <div className="app-actions">
        <button className="w3-button w3-dark-grey" onClick={() => void startPresentation()}>Presentar</button>
        <button className="w3-button w3-light-grey" onClick={() => void exportHtml()}>Exportar HTML</button>
        <button className="w3-button w3-light-grey" onClick={printProject}>Exportar PDF / Imprimir</button>
      </div>
      <EditorView project={project} projects={projects} slideIndex={Math.min(slideIndex, project.slides.length - 1)}
        setSlideIndex={setSlideIndex}
        onSaveProject={async (updated) => {
          try {
            setError('');
            await saveProject(updated);
          } catch (cause) {
            setError('No se pudo guardar el cambio.');
            throw cause;
          }
        }}
        onAddSlide={async () => run(async () => { await addSlide(project); setSlideIndex(project.slides.length); })}
        onDeleteSlide={async (id) => run(async () => { await deleteSlide(project, id); setSlideIndex(Math.max(0, slideIndex - 1)); })}
        onSaveSlide={async (slide) => run(() => updateSlide(project, slide))}
        onCopySlide={async (slide, targetId) => run(() => copySlideToProject(slide, targetId))}
        onMoveSlide={async (slide, targetId) => run(async () => {
          await moveSlideToProject(project, slide, targetId);
          setSlideIndex(Math.max(0, slideIndex - 1));
        })} />
    </> : <div className="empty-state"><h2>Mis presentaciones</h2>
      <p>{projects.length ? 'Selecciona una presentación o crea una nueva.' : 'Crea un proyecto para comenzar.'}</p>
    </div>}
  </main>;
}
