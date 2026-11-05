import type { Project } from '../../models/Project';

interface Props { project: Project; number: number; }

export default function HeaderFooter({ project, number }: Props) {
  return <>
    <header className="slide-header"><span>{project.topic}</span><span>{project.author}</span></header>
    <footer className="slide-footer"><span>{project.date}</span><span>{number}</span></footer>
  </>;
}
