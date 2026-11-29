import { useRef, type FocusEvent, type KeyboardEvent } from 'react';
import { PROJECTS } from '../lib/projects.mjs';

/** Header "Projects" disclosure menu. Native <details>/<summary> keeps it keyboard operable; Escape and leaving the menu close it. */
export default function ProjectsMenu() {
  const menu = useRef<HTMLDetailsElement>(null);
  const close = (refocus: boolean) => {
    if (!menu.current?.open) return;
    menu.current.open = false;
    if (refocus) menu.current.querySelector('summary')?.focus();
  };
  const onKeyDown = (event: KeyboardEvent) => { if (event.key === 'Escape') { event.preventDefault(); close(true); } };
  const onBlur = (event: FocusEvent) => { if (!menu.current?.contains(event.relatedTarget as Node | null)) close(false); };

  return <details className="projects-menu" ref={menu} onKeyDown={onKeyDown} onBlur={onBlur}>
    <summary>Projects<svg viewBox="0 0 12 12" width="12" height="12" aria-hidden="true" focusable="false"><path d="M2.5 4.5 6 8l3.5-3.5" fill="none" stroke="currentColor" strokeWidth="1.6" /></svg></summary>
    <ul className="projects-panel">
      {PROJECTS.map(project => <li key={project.href}>
        <a href={project.href}><strong>{project.label}</strong><span>{project.description}</span></a>
      </li>)}
    </ul>
  </details>;
}
