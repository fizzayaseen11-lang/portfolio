import { FormEvent, useEffect, useMemo, useState } from 'react';
import {
  ArrowRight,
  ArrowUpRight,
  Check,
  Copy,
  Mail,
  PenLine,
  Phone,
} from 'lucide-react';
import { DEFAULT_PORTFOLIO } from './data/defaultPortfolio';
import {
  ContactSubmission,
  ProfileData,
  ProjectCategory,
} from './types/portfolio';
import { Header } from './components/Header';
import { ProjectVisual } from './components/ProjectVisual';
import { ProjectModal } from './components/ProjectModal';
import { EditPortfolioDrawer } from './components/EditPortfolioDrawer';

const PROFILE_STORAGE_KEY = 'portfolio_profile_v8';
const INQUIRIES_STORAGE_KEY = 'portfolio_inquiries_v2';
const THEME_STORAGE_KEY = 'portfolio_theme_v1';

type FilterValue = 'All' | ProjectCategory;

const FILTER_OPTIONS: FilterValue[] = ['All', 'eBay', 'AI E-Commerce', 'SEO'];

const MARQUEE_PHRASES = [
  'eBay Virtual Assistance',
  'AI-Powered E-Commerce',
  'Search Engine Optimization',
  'Product Research',
  'Listing Optimization',
  'Store Operations',
];

function loadSavedProfile(): ProfileData {
  try {
    const raw = window.localStorage.getItem(PROFILE_STORAGE_KEY);
    if (!raw) return DEFAULT_PORTFOLIO;
    const parsed = JSON.parse(raw) as Partial<ProfileData>;
    if (!parsed || typeof parsed !== 'object' || !parsed.name || !Array.isArray(parsed.projects)) {
      return DEFAULT_PORTFOLIO;
    }
    return { ...DEFAULT_PORTFOLIO, ...parsed };
  } catch {
    return DEFAULT_PORTFOLIO;
  }
}

function loadSavedInquiries(): ContactSubmission[] {
  try {
    const raw = window.localStorage.getItem(INQUIRIES_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function loadInitialTheme(): boolean {
  try {
    const stored = window.localStorage.getItem(THEME_STORAGE_KEY);
    if (stored === 'dark') return true;
    if (stored === 'light') return false;
    return window.matchMedia?.('(prefers-color-scheme: dark)').matches ?? false;
  } catch {
    return false;
  }
}

async function copyTextSafely(value: string): Promise<boolean> {
  try {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(value);
      return true;
    }
  } catch {
    // Fall through to execCommand fallback
  }

  try {
    const textarea = document.createElement('textarea');
    textarea.value = value;
    textarea.setAttribute('readonly', '');
    textarea.style.position = 'fixed';
    textarea.style.left = '-9999px';
    document.body.appendChild(textarea);
    textarea.select();
    const ok = document.execCommand('copy');
    document.body.removeChild(textarea);
    return ok;
  } catch {
    return false;
  }
}

export default function App() {
  const [profile, setProfile] = useState<ProfileData>(() => loadSavedProfile());
  const [isDark, setIsDark] = useState<boolean>(() => loadInitialTheme());
  const [activeFilter, setActiveFilter] = useState<FilterValue>('All');
  const [selectedProjectId, setSelectedProjectId] = useState<string | null>(null);
  const [editorOpen, setEditorOpen] = useState(false);
  const [heroImageError, setHeroImageError] = useState(false);
  const [emailStatus, setEmailStatus] = useState<'idle' | 'copied' | 'failed'>('idle');
  const [phoneStatus, setPhoneStatus] = useState<'idle' | 'copied' | 'failed'>('idle');

  // Contact form state
  const [contactName, setContactName] = useState('');
  const [contactEmail, setContactEmail] = useState('');
  const [contactTopic, setContactTopic] = useState('eBay store management');
  const [contactMessage, setContactMessage] = useState('');
  const [formError, setFormError] = useState('');
  const [lastSubmitted, setLastSubmitted] = useState<ContactSubmission | null>(null);
  const [inquiries, setInquiries] = useState<ContactSubmission[]>(() => loadSavedInquiries());

  useEffect(() => {
    const root = document.documentElement;
    if (isDark) {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    try {
      window.localStorage.setItem(THEME_STORAGE_KEY, isDark ? 'dark' : 'light');
    } catch {
      // Ignore storage errors
    }
  }, [isDark]);

  useEffect(() => {
    try {
      window.localStorage.setItem(PROFILE_STORAGE_KEY, JSON.stringify(profile));
    } catch {
      // Ignore storage quota errors
    }
  }, [profile]);

  useEffect(() => {
    document.title = `${profile.name} — Portfolio`;
  }, [profile.name]);

  useEffect(() => {
    setHeroImageError(false);
  }, [profile.heroImageUrl]);

  const filteredProjects = useMemo(() => {
    if (activeFilter === 'All') return profile.projects;
    return profile.projects.filter((project) => project.category === activeFilter);
  }, [activeFilter, profile.projects]);

  const selectedIndex = useMemo(() => {
    if (!selectedProjectId) return -1;
    return filteredProjects.findIndex((p) => p.id === selectedProjectId);
  }, [filteredProjects, selectedProjectId]);

  const selectedProject = selectedIndex >= 0 ? filteredProjects[selectedIndex] : null;

  const handleNavigateProject = (direction: 'prev' | 'next') => {
    if (filteredProjects.length <= 1 || selectedIndex < 0) return;
    const offset = direction === 'next' ? 1 : -1;
    const nextIdx = (selectedIndex + offset + filteredProjects.length) % filteredProjects.length;
    setSelectedProjectId(filteredProjects[nextIdx].id);
  };

  const handleCopyEmail = async () => {
    const ok = await copyTextSafely(profile.email);
    setEmailStatus(ok ? 'copied' : 'failed');
    window.setTimeout(() => setEmailStatus('idle'), 2400);
  };

  const handleCopyPhone = async () => {
    const ok = await copyTextSafely(profile.phone);
    setPhoneStatus(ok ? 'copied' : 'failed');
    window.setTimeout(() => setPhoneStatus('idle'), 2400);
  };

  const handleResetProfile = () => {
    setProfile(DEFAULT_PORTFOLIO);
    setActiveFilter('All');
    try {
      window.localStorage.removeItem(PROFILE_STORAGE_KEY);
    } catch {
      // Ignore storage errors
    }
  };

  const handleContactSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const trimmedName = contactName.trim();
    const trimmedEmail = contactEmail.trim();
    const trimmedMessage = contactMessage.trim();

    if (!trimmedName || !trimmedEmail || !trimmedMessage) {
      setFormError('Please fill in your name, email, and a short message.');
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      setFormError('Please enter a valid email address.');
      return;
    }

    setFormError('');
    const submission: ContactSubmission = {
      id: `inq-${Date.now()}`,
      name: trimmedName,
      email: trimmedEmail,
      topic: contactTopic,
      message: trimmedMessage,
      submittedAt: new Date().toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
      }),
    };

    const nextInquiries = [submission, ...inquiries].slice(0, 10);
    setInquiries(nextInquiries);
    setLastSubmitted(submission);
    try {
      window.localStorage.setItem(INQUIRIES_STORAGE_KEY, JSON.stringify(nextInquiries));
    } catch {
      // Ignore storage errors
    }

    setContactName('');
    setContactEmail('');
    setContactMessage('');
  };

  const mailtoDraftHref = lastSubmitted
    ? `mailto:${profile.email}?subject=${encodeURIComponent(
        `Portfolio inquiry: ${lastSubmitted.topic}`
      )}&body=${encodeURIComponent(
        `Hi ${profile.name},\n\n${lastSubmitted.message}\n\nBest,\n${lastSubmitted.name} (${lastSubmitted.email})`
      )}`
    : `mailto:${profile.email}`;

  const currentYear = new Date().getFullYear();

  return (
    <div
      id="top"
      className="min-h-screen bg-[#FAFAF9] text-[#18181B] transition-colors dark:bg-[#0D0D0F] dark:text-[#F4F4F5]"
    >
      {/* Skip link for keyboard & screen-reader navigation */}
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[60] focus:rounded-lg focus:bg-accent focus:px-4 focus:py-2.5 focus:text-sm focus:font-medium focus:text-white focus:shadow-lg"
      >
        Skip to main content
      </a>

      <Header
        name={profile.name}
        isDark={isDark}
        onToggleTheme={() => setIsDark((prev) => !prev)}
      />

      <main id="main-content">
        {/* Hero Section: one concise line + Contact button + portrait */}
        <section
          aria-labelledby="hero-heading"
          className="mx-auto max-w-6xl px-5 pb-12 pt-10 sm:px-8 sm:pb-16 sm:pt-14 lg:px-10 lg:pb-20 lg:pt-16"
        >
          <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-14">
            <div className="flex flex-col justify-center lg:col-span-7">
              <p className="text-sm font-medium text-[#52525B] dark:text-[#A1A1AA]">
                {profile.location}
                {profile.companyName && profile.companyUrl ? (
                  <>
                    <span aria-hidden="true" className="mx-2 text-[#D6D3D1] dark:text-[#3F3F46]">
                      ·
                    </span>
                    <a
                      href={profile.companyUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-0.5 font-medium text-accent underline decoration-transparent underline-offset-4 transition-colors hover:text-accent-hover hover:decoration-accent dark:text-accent-light dark:hover:decoration-accent-light"
                    >
                      <span>{profile.companyName}</span>
                      <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </a>
                  </>
                ) : null}
              </p>

              <h1
                id="hero-heading"
                className="mt-5 max-w-2xl font-display text-[clamp(2rem,4.2vw,3.4rem)] font-bold leading-[1.12] tracking-[-0.03em] text-[#18181B] dark:text-[#F4F4F5]"
              >
                {profile.heroHeadline}
              </h1>

              <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center sm:gap-5">
                <a
                  href="#contact"
                  className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-lg bg-accent px-6 py-3 text-sm font-medium text-white whitespace-nowrap transition-colors duration-150 hover:bg-accent-hover focus-visible:outline-2 focus-visible:outline-offset-2 sm:min-h-[46px]"
                >
                  <span>Contact Me</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </a>

                <a
                  href="#work"
                  className="inline-flex min-h-[44px] items-center justify-center text-sm font-medium text-[#18181B] underline decoration-[#D6D3D1] underline-offset-4 transition-colors hover:text-accent hover:decoration-accent dark:text-[#E4E4E7] dark:decoration-[#3F3F46] dark:hover:text-accent-light dark:hover:decoration-accent-light sm:justify-start"
                >
                  View work &amp; training
                </a>

                <button
                  type="button"
                  onClick={() => setEditorOpen(true)}
                  className="inline-flex min-h-[44px] items-center justify-center gap-1.5 text-sm text-[#52525B] transition-colors hover:text-accent dark:text-[#A1A1AA] dark:hover:text-accent-light sm:justify-start"
                >
                  <PenLine className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Edit portfolio</span>
                </button>
              </div>
            </div>

            <div className="lg:col-span-5">
              <div className="relative mx-auto aspect-[4/5] w-full max-w-[340px] overflow-hidden rounded-2xl border border-[#E7E5E4] bg-white shadow-[0_16px_40px_-24px_rgba(24,24,27,0.2)] dark:border-[#27272A] dark:bg-[#161619] sm:max-w-[380px] lg:h-[460px] lg:max-w-none lg:aspect-auto">
                {!heroImageError && profile.heroImageUrl ? (
                  <img
                    src={profile.heroImageUrl}
                    alt={`Portrait of ${profile.name}`}
                    referrerPolicy="no-referrer"
                    onError={() => setHeroImageError(true)}
                    className="h-full w-full object-cover object-top"
                  />
                ) : (
                  <div className="flex h-full w-full flex-col justify-between bg-[#18181B] p-8 text-[#FAFAF9]">
                    <p className="font-mono text-xs text-[#A1A1AA]">{profile.location}</p>
                    <p className="font-display text-3xl font-semibold tracking-tight">
                      {profile.name}
                    </p>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Metrics strip */}
          <div className="mt-12 grid grid-cols-2 gap-x-6 gap-y-6 border-y border-[#E7E5E4] py-7 dark:border-[#27272A] sm:mt-14 sm:py-8 lg:mt-16 lg:grid-cols-4 lg:gap-x-8">
            {profile.metrics.map((metric) => (
              <div key={metric.id}>
                <p className="font-mono text-xl font-medium tracking-tight text-[#18181B] tabular-nums dark:text-[#F4F4F5] sm:text-2xl lg:text-[26px]">
                  {metric.value}
                </p>
                <p className="mt-1 text-sm font-medium text-[#18181B] dark:text-[#E4E4E7]">
                  {metric.label}
                </p>
                <p className="mt-0.5 text-xs leading-relaxed text-[#52525B] dark:text-[#A1A1AA]">
                  {metric.id === 'm1' && profile.companyUrl ? (
                    <a
                      href={profile.companyUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-0.5 font-medium text-accent underline decoration-transparent underline-offset-2 transition-colors hover:text-accent-hover hover:decoration-accent dark:text-accent-light dark:hover:decoration-accent-light"
                    >
                      <span>{metric.detail}</span>
                      <ArrowUpRight className="h-3 w-3 shrink-0" aria-hidden="true" />
                    </a>
                  ) : (
                    metric.detail
                  )}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* Subtle Marquee Ribbon */}
        <div
          aria-hidden="true"
          className="overflow-hidden border-b border-[#E7E5E4] bg-white py-3.5 text-xs tracking-wide text-[#52525B] dark:border-[#27272A] dark:bg-[#161619] dark:text-[#A1A1AA]"
        >
          <div className="marquee-track">
            {[...MARQUEE_PHRASES, ...MARQUEE_PHRASES, ...MARQUEE_PHRASES, ...MARQUEE_PHRASES].map(
              (phrase, index) => (
                <span
                  key={`${phrase}-${index}`}
                  className="inline-flex items-center whitespace-nowrap"
                >
                  <span className="px-5 font-medium sm:px-6">{phrase}</span>
                  <span className="text-[#D6D3D1] dark:text-[#3F3F46]">·</span>
                </span>
              )
            )}
          </div>
        </div>

        {/* Work & Training Cards: Problem, My Role, Tools, Result, Live Link */}
        <section
          id="work"
          aria-labelledby="work-heading"
          className="mx-auto max-w-6xl scroll-mt-20 px-5 py-16 sm:px-8 sm:py-20 lg:px-10 lg:py-24"
        >
          <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
            <div className="max-w-xl">
              <h2
                id="work-heading"
                className="font-display text-2xl font-bold tracking-tight text-[#18181B] dark:text-[#F4F4F5] sm:text-3xl lg:text-4xl"
              >
                Work &amp; training
              </h2>
              <p className="mt-2.5 text-[15px] leading-relaxed text-[#52525B] dark:text-[#A1A1AA]">
                Real roles and government-backed programs—each structured with the problem, my role, tools, result, and a verified link.
              </p>
            </div>

            <div className="-mx-5 overflow-x-auto px-5 no-scrollbar sm:mx-0 sm:px-0">
              <div
                role="tablist"
                aria-label="Filter cards by focus area"
                className="inline-flex items-center gap-1 rounded-lg bg-[#F0EFEA] p-1 dark:bg-[#1E1E22]"
              >
                {FILTER_OPTIONS.map((option) => {
                  const isActive = activeFilter === option;
                  return (
                    <button
                      key={option}
                      type="button"
                      role="tab"
                      aria-selected={isActive}
                      onClick={() => setActiveFilter(option)}
                      className={`min-h-[38px] rounded-md px-3.5 py-1.5 text-xs font-medium whitespace-nowrap shrink-0 transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-1 ${
                        isActive
                          ? 'bg-accent text-white shadow-sm'
                          : 'text-[#52525B] hover:text-[#18181B] dark:text-[#A1A1AA] dark:hover:text-white'
                      }`}
                    >
                      {option}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {filteredProjects.length === 0 ? (
            <div className="mt-10 rounded-2xl border border-[#E7E5E4] bg-white px-6 py-16 text-center dark:border-[#27272A] dark:bg-[#161619] sm:mt-12">
              <p className="font-display text-lg font-semibold text-[#18181B] dark:text-[#F4F4F5]">
                No entries in this category yet
              </p>
              <p className="mt-1.5 text-sm text-[#52525B] dark:text-[#A1A1AA]">
                Switch back to all work or add a new card in the editor.
              </p>
              <div className="mt-6 flex flex-col items-center justify-center gap-3 sm:flex-row">
                <button
                  type="button"
                  onClick={() => setActiveFilter('All')}
                  className="min-h-[44px] w-full rounded-lg bg-accent px-5 py-2.5 text-sm font-medium text-white hover:bg-accent-hover sm:w-auto"
                >
                  Show all entries
                </button>
                <button
                  type="button"
                  onClick={() => setEditorOpen(true)}
                  className="min-h-[44px] w-full rounded-lg border border-[#D6D3D1] bg-white px-5 py-2.5 text-sm font-medium text-[#18181B] hover:bg-[#F4F4F3] dark:border-[#3F3F46] dark:bg-[#1E1E22] dark:text-[#F4F4F5] dark:hover:bg-[#27272A] sm:w-auto"
                >
                  Edit Portfolio
                </button>
              </div>
            </div>
          ) : (
            <div className="mt-10 grid grid-cols-1 gap-6 sm:mt-12 lg:grid-cols-3 lg:gap-7">
              {filteredProjects.map((project) => (
                <article
                  key={project.id}
                  className="group flex flex-col rounded-2xl border border-[#E7E5E4] bg-white p-5 transition-all duration-200 hover:border-[#D6D3D1] hover:shadow-[0_12px_32px_-20px_rgba(24,24,27,0.18)] dark:border-[#27272A] dark:bg-[#161619] dark:hover:border-[#3F3F46]"
                >
                  <button
                    type="button"
                    onClick={() => setSelectedProjectId(project.id)}
                    aria-label={`View full details for ${project.title}`}
                    className="w-full rounded-xl text-left focus-visible:outline-2 focus-visible:outline-offset-4"
                  >
                    <ProjectVisual project={project} aspectClass="aspect-[16/10]" className="w-full" />
                  </button>

                  <div className="mt-5 flex flex-1 flex-col">
                    <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-[#52525B] dark:text-[#A1A1AA]">
                      <span>{project.category}</span>
                      <span aria-hidden="true" className="text-[#D6D3D1] dark:text-[#3F3F46]">
                        ·
                      </span>
                      <span className="font-mono tabular-nums">{project.year}</span>
                    </div>

                    <h3 className="mt-2 font-display text-xl font-semibold tracking-tight text-[#18181B] dark:text-[#F4F4F5]">
                      {project.title}
                    </h3>

                    <dl className="mt-4 flex-1 space-y-3 border-t border-[#E7E5E4] pt-4 text-sm dark:border-[#27272A]">
                      <div>
                        <dt className="font-mono text-xs font-medium text-accent dark:text-accent-light">
                          Problem
                        </dt>
                        <dd className="mt-0.5 leading-relaxed text-[#52525B] dark:text-[#D4D4D8]">
                          {project.problem}
                        </dd>
                      </div>
                      <div>
                        <dt className="font-mono text-xs font-medium text-accent dark:text-accent-light">
                          My role
                        </dt>
                        <dd className="mt-0.5 leading-relaxed text-[#18181B] dark:text-[#F4F4F5]">
                          {project.role}
                        </dd>
                      </div>
                      <div>
                        <dt className="font-mono text-xs font-medium text-accent dark:text-accent-light">
                          Tools
                        </dt>
                        <dd className="mt-0.5 leading-relaxed text-[#52525B] dark:text-[#D4D4D8]">
                          {project.tools}
                        </dd>
                      </div>
                      <div>
                        <dt className="font-mono text-xs font-medium text-accent dark:text-accent-light">
                          Result
                        </dt>
                        <dd className="mt-0.5 leading-relaxed text-[#18181B] dark:text-[#F4F4F5]">
                          {project.result}
                        </dd>
                      </div>
                    </dl>

                    <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-[#E7E5E4] pt-4 dark:border-[#27272A]">
                      <a
                        href={project.liveUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex min-h-[40px] items-center gap-1.5 text-sm font-medium text-accent transition-colors hover:text-accent-hover focus-visible:outline-2 focus-visible:outline-offset-2 dark:text-accent-light"
                      >
                        <span>{project.liveLinkLabel}</span>
                        <ArrowUpRight className="h-4 w-4 shrink-0" aria-hidden="true" />
                      </a>

                      <button
                        type="button"
                        onClick={() => setSelectedProjectId(project.id)}
                        className="inline-flex min-h-[40px] items-center text-xs font-medium text-[#52525B] underline decoration-[#D6D3D1] underline-offset-4 transition-colors hover:text-[#18181B] focus-visible:outline-2 focus-visible:outline-offset-2 dark:text-[#A1A1AA] dark:decoration-[#3F3F46] dark:hover:text-white"
                      >
                        Full details
                      </button>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>

        {/* Education & Certifications Section */}
        <section
          id="education"
          aria-labelledby="education-heading"
          className="scroll-mt-20 border-y border-[#E7E5E4] bg-white dark:border-[#27272A] dark:bg-[#161619]"
        >
          <div className="mx-auto max-w-6xl px-5 py-16 sm:px-8 sm:py-20 lg:px-10 lg:py-24">
            <div className="max-w-xl">
              <h2
                id="education-heading"
                className="font-display text-2xl font-bold tracking-tight text-[#18181B] dark:text-[#F4F4F5] sm:text-3xl lg:text-4xl"
              >
                Education &amp; certifications
              </h2>
              <p className="mt-2.5 text-[15px] text-[#52525B] dark:text-[#A1A1AA]">
                Academic foundation and government-backed e-commerce &amp; SEO training.
              </p>
            </div>

            <div className="mt-10 grid grid-cols-1 gap-6 sm:mt-12 md:grid-cols-3 lg:gap-8">
              {profile.education.map((edu, index) => (
                <div
                  key={edu.id}
                  className="flex flex-col border-t border-[#E7E5E4] pt-6 dark:border-[#27272A]"
                >
                  <div className="flex items-center justify-between gap-2 text-xs text-[#52525B] dark:text-[#A1A1AA]">
                    <span className="font-mono font-medium text-accent tabular-nums dark:text-accent-light">
                      0{index + 1}.
                    </span>
                    <span className="font-mono tabular-nums">
                      {edu.period} <span aria-hidden="true">·</span> {edu.status}
                    </span>
                  </div>
                  <h3 className="mt-4 font-display text-lg font-semibold tracking-tight text-[#18181B] dark:text-[#F4F4F5] sm:text-xl">
                    {edu.program}
                  </h3>
                  <p className="mt-1.5 text-sm font-medium text-accent dark:text-accent-light">
                    {edu.institution}
                  </p>
                  <p className="mt-2.5 text-sm leading-relaxed text-[#52525B] dark:text-[#D4D4D8]">
                    {edu.detail}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* About & Capabilities Section */}
        <section
          id="about"
          aria-labelledby="about-heading"
          className="mx-auto max-w-6xl scroll-mt-20 px-5 py-16 sm:px-8 sm:py-20 lg:px-10 lg:py-24"
        >
          <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:gap-16">
            <div className="lg:col-span-5">
              <h2
                id="about-heading"
                className="font-display text-2xl font-bold tracking-tight text-[#18181B] dark:text-[#F4F4F5] sm:text-3xl lg:text-4xl"
              >
                {profile.aboutHeading}
              </h2>

              <div className="mt-5 space-y-4 text-[15px] leading-[1.7] text-[#52525B] dark:text-[#D4D4D8] sm:mt-6">
                {profile.aboutParagraphs.map((paragraph, index) => (
                  <p key={index}>{paragraph}</p>
                ))}
              </div>

              <div className="mt-8 space-y-5 border-t border-[#E7E5E4] pt-7 dark:border-[#27272A] sm:mt-10 sm:pt-8">
                {profile.principles.map((principle) => (
                  <div key={principle.number} className="flex gap-4">
                    <span className="shrink-0 pt-0.5 font-mono text-xs font-medium text-accent tabular-nums dark:text-accent-light">
                      {principle.number}.
                    </span>
                    <div>
                      <h3 className="text-sm font-semibold text-[#18181B] dark:text-[#F4F4F5]">
                        {principle.title}
                      </h3>
                      <p className="mt-1 text-sm leading-relaxed text-[#52525B] dark:text-[#A1A1AA]">
                        {principle.description}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="lg:col-span-7">
              <h3 className="font-display text-xl font-semibold tracking-tight text-[#18181B] dark:text-[#F4F4F5]">
                Core skills
              </h3>
              <div className="mt-5 divide-y divide-[#E7E5E4] border-y border-[#E7E5E4] dark:divide-[#27272A] dark:border-[#27272A] sm:mt-6">
                {profile.capabilities.map((cap) => (
                  <div
                    key={cap.number}
                    className="grid grid-cols-1 gap-2.5 py-5 sm:grid-cols-12 sm:gap-6 sm:py-6"
                  >
                    <div className="sm:col-span-5">
                      <p className="font-display text-base font-semibold text-[#18181B] dark:text-[#F4F4F5]">
                        <span className="mr-2 font-mono text-xs font-normal text-accent tabular-nums dark:text-accent-light">
                          {cap.number}.
                        </span>
                        {cap.title}
                      </p>
                    </div>
                    <div className="sm:col-span-7">
                      <p className="text-sm leading-relaxed text-[#52525B] dark:text-[#D4D4D8]">
                        {cap.description}
                      </p>
                      <p className="mt-2 text-xs text-[#71717A] dark:text-[#A1A1AA]">{cap.tools}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* Experience Section */}
        <section
          id="experience"
          aria-labelledby="experience-heading"
          className="scroll-mt-20 border-t border-[#E7E5E4] bg-white dark:border-[#27272A] dark:bg-[#161619]"
        >
          <div className="mx-auto max-w-6xl px-5 py-16 sm:px-8 sm:py-20 lg:px-10 lg:py-24">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
              <div className="max-w-xl">
                <h2
                  id="experience-heading"
                  className="font-display text-2xl font-bold tracking-tight text-[#18181B] dark:text-[#F4F4F5] sm:text-3xl lg:text-4xl"
                >
                  Experience
                </h2>
                <p className="mt-2.5 text-[15px] text-[#52525B] dark:text-[#A1A1AA]">
                  Current role at Visnetic Solutions and specialized training in AI e-commerce and SEO.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setEditorOpen(true)}
                className="min-h-[40px] self-start text-sm font-medium text-accent transition-colors hover:text-accent-hover dark:text-accent-light sm:self-auto"
              >
                Update timeline
              </button>
            </div>

            <div className="mt-10 divide-y divide-[#E7E5E4] border-y border-[#E7E5E4] dark:divide-[#27272A] dark:border-[#27272A] sm:mt-12">
              {profile.experience.map((item) => (
                <div
                  key={item.id}
                  className="grid grid-cols-1 gap-2 py-6 md:grid-cols-12 md:gap-8 md:py-7"
                >
                  <p className="font-mono text-xs text-[#52525B] tabular-nums dark:text-[#A1A1AA] md:col-span-3 md:pt-1">
                    {item.period}
                  </p>
                  <div className="md:col-span-4">
                    <h3 className="font-display text-base font-semibold text-[#18181B] dark:text-[#F4F4F5]">
                      {item.role}
                    </h3>
                    <p className="mt-0.5 text-sm text-[#52525B] dark:text-[#A1A1AA]">
                      {item.companyUrl ? (
                        <a
                          href={item.companyUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-0.5 font-medium text-accent underline decoration-transparent underline-offset-4 transition-colors hover:text-accent-hover hover:decoration-accent dark:text-accent-light dark:hover:decoration-accent-light"
                        >
                          <span>{item.company}</span>
                          <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                        </a>
                      ) : (
                        item.company
                      )}{' '}
                      <span aria-hidden="true" className="text-[#D6D3D1] dark:text-[#3F3F46]">
                        ·
                      </span>{' '}
                      {item.location}
                    </p>
                  </div>
                  <p className="mt-1 text-sm leading-relaxed text-[#52525B] dark:text-[#D4D4D8] md:col-span-5 md:mt-0">
                    {item.summary}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Contact Section */}
        <section
          id="contact"
          aria-labelledby="contact-heading"
          className="scroll-mt-20 border-t border-[#E7E5E4] bg-[#FAFAF9] dark:border-[#27272A] dark:bg-[#0D0D0F]"
        >
          <div className="mx-auto max-w-6xl px-5 py-16 sm:px-8 sm:py-20 lg:px-10 lg:py-24">
            <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-16">
              <div className="lg:col-span-5">
                <h2
                  id="contact-heading"
                  className="font-display text-2xl font-bold tracking-tight text-[#18181B] dark:text-[#F4F4F5] sm:text-3xl lg:text-4xl"
                >
                  Let’s work together.
                </h2>
                <p className="mt-3 text-[15px] leading-relaxed text-[#52525B] dark:text-[#D4D4D8] sm:mt-4">
                  Looking for reliable eBay virtual assistance, AI-powered e-commerce support, or SEO optimization? Send a brief note and I’ll respond promptly.
                </p>

                <div className="mt-8 space-y-6 border-t border-[#E7E5E4] pt-6 dark:border-[#27272A]">
                  <div>
                    <p className="text-xs font-medium text-[#52525B] dark:text-[#A1A1AA]">
                      Direct email
                    </p>
                    <div className="mt-2 flex flex-wrap items-center gap-3">
                      <a
                        href={`mailto:${profile.email}`}
                        className="inline-flex min-h-[40px] items-center gap-2 font-display text-base font-semibold text-[#18181B] transition-colors hover:text-accent dark:text-[#F4F4F5] dark:hover:text-accent-light sm:text-lg"
                      >
                        <Mail className="h-4 w-4 shrink-0 text-[#71717A] dark:text-[#A1A1AA]" aria-hidden="true" />
                        <span className="break-all">{profile.email}</span>
                      </a>
                      <button
                        type="button"
                        onClick={handleCopyEmail}
                        aria-label="Copy email address"
                        className="inline-flex min-h-[38px] items-center gap-1.5 rounded-md border border-[#D6D3D1] bg-white px-3 py-1.5 text-xs font-medium text-[#18181B] transition-colors hover:bg-[#F4F4F3] dark:border-[#3F3F46] dark:bg-[#161619] dark:text-[#F4F4F5] dark:hover:bg-[#232327]"
                      >
                        {emailStatus === 'copied' ? (
                          <>
                            <Check className="h-3.5 w-3.5 text-accent dark:text-accent-light" aria-hidden="true" />
                            <span>Copied</span>
                          </>
                        ) : emailStatus === 'failed' ? (
                          <span>Unavailable</span>
                        ) : (
                          <>
                            <Copy className="h-3.5 w-3.5 text-[#71717A] dark:text-[#A1A1AA]" aria-hidden="true" />
                            <span>Copy</span>
                          </>
                        )}
                      </button>
                    </div>
                  </div>

                  {profile.phone && (
                    <div>
                      <p className="text-xs font-medium text-[#52525B] dark:text-[#A1A1AA]">
                        Phone / WhatsApp
                      </p>
                      <div className="mt-2 flex flex-wrap items-center gap-3">
                        <a
                          href={`tel:${profile.phone.replace(/\s+/g, '')}`}
                          className="inline-flex min-h-[40px] items-center gap-2 font-mono text-base font-medium tabular-nums text-[#18181B] transition-colors hover:text-accent dark:text-[#F4F4F5] dark:hover:text-accent-light"
                        >
                          <Phone className="h-4 w-4 shrink-0 text-[#71717A] dark:text-[#A1A1AA]" aria-hidden="true" />
                          <span>{profile.phone}</span>
                        </a>
                        <button
                          type="button"
                          onClick={handleCopyPhone}
                          aria-label="Copy phone number"
                          className="inline-flex min-h-[38px] items-center gap-1.5 rounded-md border border-[#D6D3D1] bg-white px-3 py-1.5 text-xs font-medium text-[#18181B] transition-colors hover:bg-[#F4F4F3] dark:border-[#3F3F46] dark:bg-[#161619] dark:text-[#F4F4F5] dark:hover:bg-[#232327]"
                        >
                          {phoneStatus === 'copied' ? (
                            <>
                              <Check className="h-3.5 w-3.5 text-accent dark:text-accent-light" aria-hidden="true" />
                              <span>Copied</span>
                            </>
                          ) : phoneStatus === 'failed' ? (
                            <span>Unavailable</span>
                          ) : (
                            <>
                              <Copy className="h-3.5 w-3.5 text-[#71717A] dark:text-[#A1A1AA]" aria-hidden="true" />
                              <span>Copy</span>
                            </>
                          )}
                        </button>
                      </div>
                    </div>
                  )}

                  <span className="sr-only" aria-live="polite">
                    {emailStatus === 'copied' ? 'Email address copied to clipboard.' : ''}
                    {phoneStatus === 'copied' ? 'Phone number copied to clipboard.' : ''}
                  </span>
                </div>

                <div className="mt-8 flex flex-wrap items-center gap-6 text-sm font-medium text-[#52525B] dark:text-[#A1A1AA]">
                  <a
                    href={profile.socials.linkedin}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-[40px] items-center gap-1 transition-colors hover:text-accent dark:hover:text-accent-light"
                  >
                    <span>LinkedIn</span>
                    <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </a>
                  <a
                    href={profile.socials.facebook}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-[40px] items-center gap-1 transition-colors hover:text-accent dark:hover:text-accent-light"
                  >
                    <span>Facebook</span>
                    <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </a>
                  {profile.companyUrl && (
                    <a
                      href={profile.companyUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex min-h-[40px] items-center gap-1 transition-colors hover:text-accent dark:hover:text-accent-light"
                    >
                      <span>Visnetic Solutions</span>
                      <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </a>
                  )}
                </div>
              </div>

              <div className="lg:col-span-7">
                <form
                  onSubmit={handleContactSubmit}
                  noValidate
                  className="rounded-2xl border border-[#E7E5E4] bg-white p-5 dark:border-[#27272A] dark:bg-[#161619] sm:p-8"
                >
                  <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                    <div>
                      <label
                        htmlFor="contact-name"
                        className="block text-xs font-medium text-[#52525B] dark:text-[#A1A1AA]"
                      >
                        Name
                      </label>
                      <input
                        id="contact-name"
                        type="text"
                        autoComplete="name"
                        value={contactName}
                        onChange={(e) => setContactName(e.target.value)}
                        placeholder="Your name"
                        required
                        className="mt-1.5 min-h-[48px] w-full rounded-lg border border-[#D6D3D1] bg-[#FAFAF9] px-3.5 py-2.5 text-base text-[#18181B] placeholder:text-[#71717A] focus:border-accent focus:bg-white focus:outline-none dark:border-[#3F3F46] dark:bg-[#1E1E22] dark:text-[#F4F4F5] dark:focus:border-accent-light dark:focus:bg-[#1E1E22] sm:min-h-[44px] sm:text-sm"
                      />
                    </div>
                    <div>
                      <label
                        htmlFor="contact-email"
                        className="block text-xs font-medium text-[#52525B] dark:text-[#A1A1AA]"
                      >
                        Email
                      </label>
                      <input
                        id="contact-email"
                        type="email"
                        autoComplete="email"
                        value={contactEmail}
                        onChange={(e) => setContactEmail(e.target.value)}
                        placeholder="you@company.com"
                        required
                        className="mt-1.5 min-h-[48px] w-full rounded-lg border border-[#D6D3D1] bg-[#FAFAF9] px-3.5 py-2.5 text-base text-[#18181B] placeholder:text-[#71717A] focus:border-accent focus:bg-white focus:outline-none dark:border-[#3F3F46] dark:bg-[#1E1E22] dark:text-[#F4F4F5] dark:focus:border-accent-light dark:focus:bg-[#1E1E22] sm:min-h-[44px] sm:text-sm"
                      />
                    </div>
                  </div>

                  <div className="mt-5">
                    <label
                      htmlFor="contact-topic"
                      className="block text-xs font-medium text-[#52525B] dark:text-[#A1A1AA]"
                    >
                      Inquiry type
                    </label>
                    <select
                      id="contact-topic"
                      value={contactTopic}
                      onChange={(e) => setContactTopic(e.target.value)}
                      className="mt-1.5 min-h-[48px] w-full rounded-lg border border-[#D6D3D1] bg-[#FAFAF9] px-3.5 py-2.5 text-base text-[#18181B] focus:border-accent focus:bg-white focus:outline-none dark:border-[#3F3F46] dark:bg-[#1E1E22] dark:text-[#F4F4F5] dark:focus:border-accent-light sm:min-h-[44px] sm:text-sm"
                    >
                      <option value="eBay store management">eBay store management</option>
                      <option value="Product listing & SEO">Product listing &amp; SEO</option>
                      <option value="AI e-commerce workflow">AI e-commerce workflow</option>
                      <option value="Virtual assistant role">Virtual assistant role</option>
                      <option value="General inquiry">General inquiry</option>
                    </select>
                  </div>

                  <div className="mt-5">
                    <label
                      htmlFor="contact-message"
                      className="block text-xs font-medium text-[#52525B] dark:text-[#A1A1AA]"
                    >
                      Project details
                    </label>
                    <textarea
                      id="contact-message"
                      rows={4}
                      value={contactMessage}
                      onChange={(e) => setContactMessage(e.target.value)}
                      placeholder="Share a quick overview and how I can help."
                      required
                      className="mt-1.5 w-full rounded-lg border border-[#D6D3D1] bg-[#FAFAF9] px-3.5 py-2.5 text-base text-[#18181B] placeholder:text-[#71717A] focus:border-accent focus:bg-white focus:outline-none dark:border-[#3F3F46] dark:bg-[#1E1E22] dark:text-[#F4F4F5] dark:focus:border-accent-light sm:text-sm"
                    />
                  </div>

                  {formError && (
                    <p role="alert" className="mt-4 text-sm text-red-700 dark:text-red-300">
                      {formError}
                    </p>
                  )}

                  {lastSubmitted && !formError && (
                    <div
                      role="status"
                      className="mt-4 rounded-lg border border-accent-border bg-accent-soft px-4 py-3 text-sm text-[#115E59] dark:border-[#115E59] dark:bg-[#042F2E] dark:text-[#99F6E4]"
                    >
                      <p>
                        Thanks, {lastSubmitted.name}. Your note about{' '}
                        {lastSubmitted.topic.toLowerCase()} was saved in this browser on{' '}
                        {lastSubmitted.submittedAt}.
                      </p>
                      <a
                        href={mailtoDraftHref}
                        className="mt-2 inline-flex items-center gap-1 font-medium underline underline-offset-4"
                      >
                        <span>Send via your email app</span>
                        <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                      </a>
                    </div>
                  )}

                  <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                    <button
                      type="submit"
                      className="inline-flex min-h-[48px] w-full items-center justify-center rounded-lg bg-accent px-6 py-3 text-sm font-medium text-white whitespace-nowrap transition-colors duration-150 hover:bg-accent-hover focus-visible:outline-2 focus-visible:outline-offset-2 sm:min-h-[44px] sm:w-auto sm:py-2.5"
                    >
                      Send Message
                    </button>
                    <p className="text-center text-xs text-[#52525B] dark:text-[#A1A1AA] sm:text-right">
                      Replies typically within 2 business days.
                    </p>
                  </div>
                </form>

                {inquiries.length > 0 && (
                  <p className="mt-3 text-xs text-[#52525B] dark:text-[#A1A1AA]">
                    {inquiries.length} {inquiries.length === 1 ? 'note' : 'notes'} saved in this browser.
                  </p>
                )}
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* Quiet Footer */}
      <footer className="border-t border-[#E7E5E4] bg-white dark:border-[#27272A] dark:bg-[#161619]">
        <div className="mx-auto flex max-w-6xl flex-col gap-4 px-5 py-8 text-xs text-[#52525B] dark:text-[#A1A1AA] sm:flex-row sm:items-center sm:justify-between sm:px-8 lg:px-10">
          <p>
            © {currentYear} {profile.name}{' '}
            <span aria-hidden="true" className="mx-1.5 text-[#D6D3D1] dark:text-[#3F3F46]">
              ·
            </span>{' '}
            {profile.location}
          </p>
          <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
            <a href="#work" className="transition-colors hover:text-[#18181B] dark:hover:text-white">
              Work
            </a>
            <a href="#education" className="transition-colors hover:text-[#18181B] dark:hover:text-white">
              Education
            </a>
            <a href="#about" className="transition-colors hover:text-[#18181B] dark:hover:text-white">
              About
            </a>
            <a href="#experience" className="transition-colors hover:text-[#18181B] dark:hover:text-white">
              Experience
            </a>
            <button
              type="button"
              onClick={() => setEditorOpen(true)}
              className="transition-colors hover:text-accent dark:hover:text-accent-light"
            >
              Edit Portfolio
            </button>
          </div>
        </div>
      </footer>

      <ProjectModal
        project={selectedProject}
        onClose={() => setSelectedProjectId(null)}
        onNavigate={handleNavigateProject}
        currentIndex={Math.max(0, selectedIndex)}
        totalCount={filteredProjects.length}
      />

      <EditPortfolioDrawer
        isOpen={editorOpen}
        onClose={() => setEditorOpen(false)}
        profile={profile}
        onUpdate={setProfile}
        onReset={handleResetProfile}
      />
    </div>
  );
}
