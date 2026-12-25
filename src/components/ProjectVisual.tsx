import { useState } from 'react';
import { ProjectItem } from '../types/portfolio';

interface ProjectVisualProps {
  project: ProjectItem;
  className?: string;
  aspectClass?: string;
  priority?: boolean;
}

export function ProjectVisual({
  project,
  className = '',
  aspectClass = 'aspect-[4/3]',
}: ProjectVisualProps) {
  const [imageFailed, setImageFailed] = useState(false);

  const showImage = Boolean(project.imageUrl) && !imageFailed;

  if (showImage) {
    return (
      <div
        className={`relative overflow-hidden rounded-xl bg-[#ECECE8] ${aspectClass} ${className}`}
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
        className={`relative overflow-hidden rounded-xl bg-[#1D4ED8] text-white ${aspectClass} ${className}`}
      >
        <svg
          aria-hidden="true"
          viewBox="0 0 800 450"
          className="absolute inset-0 h-full w-full opacity-25"
          preserveAspectRatio="xMidYMid slice"
        >
          <defs>
            <pattern id="cobalt-dots" width="40" height="40" patternUnits="userSpaceOnUse">
              <path d="M 40 0 L 0 0 0 40" fill="none" stroke="white" strokeWidth="1" />
            </pattern>
          </defs>
          <rect width="800" height="450" fill="url(#cobalt-dots)" />
          <circle cx="590" cy="225" r="140" fill="none" stroke="white" strokeWidth="1.5" />
          <circle cx="590" cy="225" r="88" fill="none" stroke="white" strokeWidth="1" />
        </svg>
        <div className="relative flex h-full flex-col justify-between p-8 md:p-10">
          <p className="font-mono text-xs tracking-wide text-white/80">
            {project.year} · {project.category}
          </p>
          <div className="max-w-md">
            <p className="font-display text-3xl font-semibold tracking-tight leading-tight md:text-4xl">
              {project.title}
            </p>
            <p className="mt-3 text-sm leading-relaxed text-white/80">
              {project.subtitle}
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div
      className={`relative overflow-hidden rounded-xl bg-[#141413] text-[#F7F7F5] ${aspectClass} ${className}`}
    >
      <svg
        aria-hidden="true"
        viewBox="0 0 800 450"
        className="absolute inset-0 h-full w-full"
        preserveAspectRatio="xMidYMid slice"
      >
        <g stroke="#2C2C2A" strokeWidth="1">
          <line x1="0" y1="90" x2="800" y2="90" />
          <line x1="0" y1="180" x2="800" y2="180" />
          <line x1="0" y1="270" x2="800" y2="270" />
          <line x1="0" y1="360" x2="800" y2="360" />
          <line x1="160" y1="0" x2="160" y2="450" />
          <line x1="320" y1="0" x2="320" y2="450" />
          <line x1="480" y1="0" x2="480" y2="450" />
          <line x1="640" y1="0" x2="640" y2="450" />
        </g>
        <rect x="320" y="90" width="240" height="44" rx="6" fill="#1D4ED8" fillOpacity="0.92" />
        <rect x="352" y="156" width="320" height="44" rx="6" fill="#272725" stroke="#3F3F3C" />
        <rect x="480" y="222" width="192" height="44" rx="6" fill="#F7F7F5" fillOpacity="0.92" />
        <rect x="320" y="288" width="160" height="44" rx="6" fill="#272725" stroke="#3F3F3C" />
        <line x1="320" y1="66" x2="320" y2="360" stroke="#60A5FA" strokeWidth="1.5" strokeDasharray="4 4" />
        <circle cx="320" cy="66" r="4" fill="#60A5FA" />
      </svg>

      <div className="relative flex h-full flex-col justify-between p-8 md:p-10">
        <div className="flex items-center justify-between text-xs text-[#A3A39E]">
          <span className="font-mono">{project.client}</span>
          <span className="font-mono tabular-nums">{project.year}</span>
        </div>

        <div className="max-w-xs">
          <p className="font-display text-2xl font-semibold tracking-tight text-white md:text-3xl">
            {project.title}
          </p>
          <p className="mt-2.5 text-sm leading-relaxed text-[#C2C2BC]">
            Weekly store health, listing batches, and SEO optimization schedule.
          </p>
        </div>
      </div>
    </div>
  );
}
