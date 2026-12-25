import { useEffect } from 'react';
import { ArrowLeft, ArrowRight, ArrowUpRight, X } from 'lucide-react';
import { ProjectItem } from '../types/portfolio';
import { ProjectVisual } from './ProjectVisual';

interface ProjectModalProps {
  project: ProjectItem | null;
  onClose: () => void;
  onNavigate: (direction: 'prev' | 'next') => void;
  currentIndex: number;
  totalCount: number;
}

export function ProjectModal({
  project,
  onClose,
  onNavigate,
  currentIndex,
  totalCount,
}: ProjectModalProps) {
  useEffect(() => {
    if (!project) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      } else if (event.key === 'ArrowRight' && totalCount > 1) {
        onNavigate('next');
      } else if (event.key === 'ArrowLeft' && totalCount > 1) {
        onNavigate('prev');
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [project, onClose, onNavigate, totalCount]);

  if (!project) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="case-study-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#141413]/75 p-4 backdrop-blur-sm md:p-8"
      onClick={onClose}
    >
      <div
        className="relative flex max-h-[92vh] w-full max-w-5xl flex-col overflow-hidden rounded-2xl bg-[#F7F7F5] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top bar */}
        <div className="flex items-center justify-between gap-4 border-b border-[#E6E6E1] bg-white px-6 py-4 md:px-8">
          <div className="flex items-center gap-2 text-xs text-[#5C5C57] min-w-0">
            <span className="font-mono tabular-nums">
              {String(currentIndex + 1).padStart(2, '0')} / {String(totalCount).padStart(2, '0')}
            </span>
            <span aria-hidden="true">·</span>
            <span className="truncate">{project.category}</span>
            <span aria-hidden="true" className="hidden sm:inline">·</span>
            <span className="hidden font-mono tabular-nums sm:inline">{project.year}</span>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close case study"
            className="inline-flex h-10 w-10 items-center justify-center rounded-lg text-[#141413] transition-colors hover:bg-[#ECECE8] focus-visible:outline-2 focus-visible:outline-offset-2 shrink-0"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Scrollable body */}
        <div className="overflow-y-auto px-6 py-8 md:px-10 md:py-10">
          <div className="max-w-3xl">
            <p className="text-sm text-[#5C5C57]">
              {project.client} <span aria-hidden="true">·</span> {project.role}{' '}
              <span aria-hidden="true">·</span> {project.duration}
            </p>
            <h2
              id="case-study-title"
              className="mt-3 font-display text-3xl font-bold tracking-tight text-[#141413] md:text-4xl"
            >
              {project.title}
            </h2>
            <p className="mt-4 text-base leading-relaxed text-[#454540] md:text-lg">
              {project.summary}
            </p>
          </div>

          <div className="mt-8">
            <ProjectVisual project={project} aspectClass="aspect-[16/9]" />
          </div>

          {/* Outcomes strip */}
          {project.outcomes.length > 0 && (
            <div className="mt-8 grid grid-cols-1 gap-6 border-y border-[#E6E6E1] py-6 sm:grid-cols-3">
              {project.outcomes.map((outcome) => (
                <div key={outcome.label}>
                  <p className="font-mono text-2xl font-medium tracking-tight text-[#141413] tabular-nums md:text-3xl">
                    {outcome.value}
                  </p>
                  <p className="mt-1 text-sm font-medium text-[#141413]">{outcome.label}</p>
                  <p className="mt-0.5 text-xs leading-relaxed text-[#5C5C57]">{outcome.context}</p>
                </div>
              ))}
            </div>
          )}

          {/* Narrative split */}
          <div className="mt-8 grid grid-cols-1 gap-8 md:grid-cols-12">
            <div className="space-y-6 md:col-span-8">
              <div>
                <h3 className="font-display text-lg font-semibold text-[#141413]">The challenge</h3>
                <p className="mt-2 text-sm leading-relaxed text-[#454540] md:text-[15px]">
                  {project.challenge}
                </p>
              </div>
              <div>
                <h3 className="font-display text-lg font-semibold text-[#141413]">The approach</h3>
                <p className="mt-2 text-sm leading-relaxed text-[#454540] md:text-[15px]">
                  {project.solution}
                </p>
              </div>
            </div>

            <div className="md:col-span-4 md:border-l md:border-[#E6E6E1] md:pl-8">
              <h3 className="font-display text-lg font-semibold text-[#141413]">Deliverables</h3>
              <ul className="mt-3 divide-y divide-[#E6E6E1] text-sm text-[#454540]">
                {project.deliverables.map((item) => (
                  <li key={item} className="py-2.5 first:pt-0">
                    {item}
                  </li>
                ))}
              </ul>

              {project.liveUrl && (
                <a
                  href={project.liveUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-6 inline-flex items-center gap-1.5 text-sm font-medium text-[#1D4ED8] transition-colors hover:text-[#1E40AF]"
                >
                  <span>Visit live preview</span>
                  <ArrowUpRight className="h-4 w-4" />
                </a>
              )}
            </div>
          </div>
        </div>

        {/* Footer navigation */}
        <div className="flex items-center justify-between border-t border-[#E6E6E1] bg-white px-6 py-4 md:px-8">
          <button
            type="button"
            onClick={() => onNavigate('prev')}
            disabled={totalCount <= 1}
            className="inline-flex min-h-[40px] items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium text-[#141413] whitespace-nowrap transition-colors hover:bg-[#ECECE8] disabled:opacity-40"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Previous project</span>
          </button>

          <button
            type="button"
            onClick={() => onNavigate('next')}
            disabled={totalCount <= 1}
            className="inline-flex min-h-[40px] items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium text-[#141413] whitespace-nowrap transition-colors hover:bg-[#ECECE8] disabled:opacity-40"
          >
            <span>Next project</span>
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
