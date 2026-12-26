import { useEffect, useRef } from 'react';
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
  const closeButtonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!project) return;

    const previouslyFocused = document.activeElement as HTMLElement | null;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    window.setTimeout(() => {
      closeButtonRef.current?.focus();
    }, 0);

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
      previouslyFocused?.focus?.();
    };
  }, [project, onClose, onNavigate, totalCount]);

  if (!project) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="case-study-title"
      className="fixed inset-0 z-50 flex items-end justify-center bg-[#18181B]/70 p-0 backdrop-blur-sm sm:items-center sm:p-6 lg:p-8"
      onClick={onClose}
    >
      <div
        className="relative flex max-h-[94dvh] w-full max-w-5xl flex-col overflow-hidden rounded-t-2xl bg-[#FAFAF9] shadow-2xl dark:bg-[#111114] dark:ring-1 dark:ring-[#27272A] sm:max-h-[92vh] sm:rounded-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top bar */}
        <div className="flex items-center justify-between gap-4 border-b border-[#E7E5E4] bg-white px-5 py-3.5 dark:border-[#27272A] dark:bg-[#161619] sm:px-8 sm:py-4">
          <div className="flex min-w-0 items-center gap-2 text-xs text-[#52525B] dark:text-[#A1A1AA]">
            <span className="font-mono tabular-nums">
              {String(currentIndex + 1).padStart(2, '0')} / {String(totalCount).padStart(2, '0')}
            </span>
            <span aria-hidden="true">·</span>
            <span className="truncate">{project.category}</span>
            <span aria-hidden="true" className="hidden sm:inline">·</span>
            <span className="hidden font-mono tabular-nums sm:inline">{project.year}</span>
          </div>

          <button
            ref={closeButtonRef}
            type="button"
            onClick={onClose}
            aria-label="Close details dialog"
            className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-lg text-[#18181B] transition-colors hover:bg-[#F4F4F3] focus-visible:outline-2 focus-visible:outline-offset-2 dark:text-[#F4F4F5] dark:hover:bg-[#232327] sm:h-10 sm:w-10"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        {/* Scrollable body */}
        <div className="overflow-y-auto px-5 py-6 sm:px-8 sm:py-8 lg:px-10 lg:py-10">
          <div className="max-w-3xl">
            <p className="text-xs text-[#52525B] dark:text-[#A1A1AA] sm:text-sm">
              {project.client} <span aria-hidden="true">·</span> {project.duration}
            </p>
            <h2
              id="case-study-title"
              className="mt-2.5 font-display text-2xl font-bold tracking-tight text-[#18181B] dark:text-[#F4F4F5] sm:mt-3 sm:text-3xl lg:text-4xl"
            >
              {project.title}
            </h2>
            <p className="mt-3 text-[15px] leading-relaxed text-[#52525B] dark:text-[#D4D4D8] sm:mt-4 sm:text-base">
              {project.summary}
            </p>
          </div>

          <div className="mt-6 sm:mt-8">
            <ProjectVisual project={project} aspectClass="aspect-[16/10] sm:aspect-[16/9]" />
          </div>

          {/* Structured Problem / Role / Tools / Result ledger */}
          <dl className="mt-6 grid grid-cols-1 gap-5 border-y border-[#E7E5E4] py-6 dark:border-[#27272A] sm:mt-8 sm:grid-cols-2 sm:gap-6">
            <div>
              <dt className="font-mono text-xs font-medium text-accent dark:text-accent-light">
                Problem
              </dt>
              <dd className="mt-1.5 text-sm leading-relaxed text-[#18181B] dark:text-[#E4E4E7]">
                {project.problem}
              </dd>
            </div>
            <div>
              <dt className="font-mono text-xs font-medium text-accent dark:text-accent-light">
                My role
              </dt>
              <dd className="mt-1.5 text-sm leading-relaxed text-[#18181B] dark:text-[#E4E4E7]">
                {project.role}
              </dd>
            </div>
            <div>
              <dt className="font-mono text-xs font-medium text-accent dark:text-accent-light">
                Tools
              </dt>
              <dd className="mt-1.5 text-sm leading-relaxed text-[#18181B] dark:text-[#E4E4E7]">
                {project.tools}
              </dd>
            </div>
            <div>
              <dt className="font-mono text-xs font-medium text-accent dark:text-accent-light">
                Result
              </dt>
              <dd className="mt-1.5 text-sm leading-relaxed text-[#18181B] dark:text-[#E4E4E7]">
                {project.result}
              </dd>
            </div>
          </dl>

          {/* Deliverables + Live Link */}
          <div className="mt-6 grid grid-cols-1 gap-8 sm:mt-8 md:grid-cols-12">
            <div className="md:col-span-7">
              <h3 className="font-display text-lg font-semibold text-[#18181B] dark:text-[#F4F4F5]">
                Key approach
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-[#52525B] dark:text-[#D4D4D8] sm:text-[15px]">
                {project.solution}
              </p>

              {project.liveUrl && (
                <a
                  href={project.liveUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-6 inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-accent px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-accent-hover focus-visible:outline-2 focus-visible:outline-offset-2"
                >
                  <span>{project.liveLinkLabel || 'Open live link'}</span>
                  <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                </a>
              )}
            </div>

            <div className="border-t border-[#E7E5E4] pt-6 dark:border-[#27272A] md:col-span-5 md:border-l md:border-t-0 md:pl-8 md:pt-0">
              <h3 className="font-display text-lg font-semibold text-[#18181B] dark:text-[#F4F4F5]">
                Focus areas
              </h3>
              <ul className="mt-3 divide-y divide-[#E7E5E4] text-sm text-[#52525B] dark:divide-[#27272A] dark:text-[#D4D4D8]">
                {project.deliverables.map((item) => (
                  <li key={item} className="py-2.5 first:pt-0">
                    {item}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>

        {/* Footer navigation */}
        <div className="flex items-center justify-between border-t border-[#E7E5E4] bg-white px-4 py-3 dark:border-[#27272A] dark:bg-[#161619] sm:px-8 sm:py-4">
          <button
            type="button"
            onClick={() => onNavigate('prev')}
            disabled={totalCount <= 1}
            className="inline-flex min-h-[44px] items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium text-[#18181B] whitespace-nowrap transition-colors hover:bg-[#F4F4F3] focus-visible:outline-2 focus-visible:outline-offset-2 disabled:opacity-40 dark:text-[#F4F4F5] dark:hover:bg-[#232327]"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            <span>Previous</span>
          </button>

          <button
            type="button"
            onClick={() => onNavigate('next')}
            disabled={totalCount <= 1}
            className="inline-flex min-h-[44px] items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium text-[#18181B] whitespace-nowrap transition-colors hover:bg-[#F4F4F3] focus-visible:outline-2 focus-visible:outline-offset-2 disabled:opacity-40 dark:text-[#F4F4F5] dark:hover:bg-[#232327]"
          >
            <span>Next</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      </div>
    </div>
  );
}
