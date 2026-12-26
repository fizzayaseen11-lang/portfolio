import { useState } from 'react';
import { ProjectItem } from '../types/portfolio';

interface ProjectVisualProps {
  project: ProjectItem;
  className?: string;
  aspectClass?: string;
}

export function ProjectVisual({
  project,
  className = '',
  aspectClass = 'aspect-[16/10]',
}: ProjectVisualProps) {
  const [imageFailed, setImageFailed] = useState(false);

  const showImage = Boolean(project.imageUrl) && !imageFailed;

  if (showImage) {
    return (
      <div
        className={`relative overflow-hidden rounded-xl bg-[#F4F4F3] dark:bg-[#232327] ${aspectClass} ${className}`}
      >
        <img
          src={project.imageUrl}
          alt={project.imageAlt}
          referrerPolicy="no-referrer"
          onError={() => setImageFailed(true)}
          className="h-full w-full object-cover transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.03]"
        />
      </div>
    );
  }

  if (project.visualVariant === 'cobalt-grid') {
    return (
      <div
        className={`relative overflow-hidden rounded-xl bg-accent text-white ${aspectClass} ${className}`}
      >
        <svg
          aria-hidden="true"
          viewBox="0 0 800 450"
          className="absolute inset-0 h-full w-full opacity-20"
          preserveAspectRatio="xMidYMid slice"
        >
          <defs>
            <pattern id="accent-grid" width="40" height="40" patternUnits="userSpaceOnUse">
              <path d="M 40 0 L 0 0 0 40" fill="none" stroke="white" strokeWidth="1" />
            </pattern>
          </defs>
          <rect width="800" height="450" fill="url(#accent-grid)" />
          <circle cx="600" cy="225" r="136" fill="none" stroke="white" strokeWidth="1.5" />
          <circle cx="600" cy="225" r="84" fill="none" stroke="white" strokeWidth="1" />
        </svg>
        <div className="relative flex h-full flex-col justify-between p-6 sm:p-8">
          <p className="font-mono text-xs tracking-wide text-white/85">
            {project.year} · {project.category}
          </p>
          <div className="max-w-md">
            <p className="font-display text-2xl font-semibold tracking-tight leading-tight sm:text-3xl">
              {project.title}
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div
      className={`relative overflow-hidden rounded-xl bg-[#18181B] text-[#FAFAF9] dark:bg-[#232327] ${aspectClass} ${className}`}
    >
      <svg
        aria-hidden="true"
        viewBox="0 0 800 450"
        className="absolute inset-0 h-full w-full"
        preserveAspectRatio="xMidYMid slice"
      >
        <g stroke="#2E2E33" strokeWidth="1">
          <line x1="0" y1="90" x2="800" y2="90" />
          <line x1="0" y1="180" x2="800" y2="180" />
          <line x1="0" y1="270" x2="800" y2="270" />
          <line x1="0" y1="360" x2="800" y2="360" />
          <line x1="160" y1="0" x2="160" y2="450" />
          <line x1="320" y1="0" x2="320" y2="450" />
          <line x1="480" y1="0" x2="480" y2="450" />
          <line x1="640" y1="0" x2="640" y2="450" />
        </g>
        <rect x="320" y="90" width="240" height="44" rx="6" fill="#0F766E" />
        <rect x="352" y="156" width="320" height="44" rx="6" fill="#27272A" stroke="#3F3F46" />
        <rect x="480" y="222" width="192" height="44" rx="6" fill="#FAFAF9" fillOpacity="0.92" />
        <rect x="320" y="288" width="160" height="44" rx="6" fill="#27272A" stroke="#3F3F46" />
        <line x1="320" y1="66" x2="320" y2="360" stroke="#5EEAD4" strokeWidth="1.5" strokeDasharray="4 4" />
        <circle cx="320" cy="66" r="4" fill="#5EEAD4" />
      </svg>

      <div className="relative flex h-full flex-col justify-between p-6 sm:p-8">
        <div className="flex items-center justify-between text-xs text-[#D4D4D8]">
          <span className="font-mono">{project.client}</span>
          <span className="font-mono tabular-nums">{project.year}</span>
        </div>

        <div className="max-w-xs">
          <p className="font-display text-xl font-semibold tracking-tight text-white sm:text-2xl">
            {project.title}
          </p>
        </div>
      </div>
    </div>
  );
}
