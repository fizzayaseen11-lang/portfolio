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

const PROFILE_STORAGE_KEY = 'portfolio_profile_v7';
const INQUIRIES_STORAGE_KEY = 'portfolio_inquiries_v2';

type FilterValue = 'All' | ProjectCategory;

const FILTER_OPTIONS: FilterValue[] = ['All', 'eBay', 'AI E-Commerce', 'SEO', 'Operations'];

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

export default function App() {
  const [profile, setProfile] = useState<ProfileData>(() => loadSavedProfile());
  const [activeFilter, setActiveFilter] = useState<FilterValue>('All');
  const [selectedProjectId, setSelectedProjectId] = useState<string | null>(null);
  const [editorOpen, setEditorOpen] = useState(false);
  const [heroImageError, setHeroImageError] = useState(false);
  const [emailCopied, setEmailCopied] = useState(false);
  const [phoneCopied, setPhoneCopied] = useState(false);

  // Contact form state
  const [contactName, setContactName] = useState('');
  const [contactEmail, setContactEmail] = useState('');
  const [contactTopic, setContactTopic] = useState('eBay store management');
  const [contactMessage, setContactMessage] = useState('');
  const [formError, setFormError] = useState('');
  const [lastSubmitted, setLastSubmitted] = useState<ContactSubmission | null>(null);
  const [inquiries, setInquiries] = useState<ContactSubmission[]>(() => loadSavedInquiries());

  useEffect(() => {
    try {
      window.localStorage.setItem(PROFILE_STORAGE_KEY, JSON.stringify(profile));
    } catch {
      // Ignore storage quota errors cleanly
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
    try {
      await navigator.clipboard.writeText(profile.email);
      setEmailCopied(true);
      window.setTimeout(() => setEmailCopied(false), 2000);
    } catch {
      setEmailCopied(false);
    }
  };

  const handleCopyPhone = async () => {
    try {
      await navigator.clipboard.writeText(profile.phone);
      setPhoneCopied(true);
      window.setTimeout(() => setPhoneCopied(false), 2000);
    } catch {
      setPhoneCopied(false);
    }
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
      setFormError('Please fill in your name, email, and a short note about the project.');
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

  const currentYear = new Date().getFullYear();

  return (
    <div id="top" className="min-h-screen bg-[#F7F7F5] text-[#141413]">
      <Header name={profile.name} />

      <main>
        {/* Hero Split */}
        <section className="mx-auto max-w-6xl px-6 pb-14 pt-12 md:px-10 md:pb-20 md:pt-16">
          <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-14">
            {/* Left column */}
            <div className="flex flex-col justify-center lg:col-span-7">
              <p className="font-display text-[clamp(1.75rem,2.8vw,2.25rem)] font-bold leading-tight tracking-[-0.025em] text-[#0A0A0A]">
                {profile.name}
              </p>

              <p className="mt-1.5 text-sm font-medium text-[#52524D]">
                {profile.role} <span aria-hidden="true" className="mx-1.5 text-[#C2C2BC]">·</span> {profile.location}
              </p>

              <h1 className="mt-6 max-w-xl font-display text-[clamp(2.65rem,5vw,4.45rem)] font-bold leading-[1.03] tracking-[-0.035em] text-[#141413]">
                {profile.heroHeadline}
              </h1>

              <p className="mt-6 max-w-lg text-base leading-[1.68] text-[#454540] md:text-[17px]">
                {profile.heroLead}
              </p>

              <div className="mt-9 flex flex-wrap items-center gap-3.5">
                <a
                  href="#work"
                  className="inline-flex min-h-[46px] items-center gap-2 rounded-lg bg-[#141413] px-6 py-3 text-sm font-medium text-white whitespace-nowrap transition-all duration-150 hover:bg-[#2C2C2A] focus-visible:outline-2 focus-visible:outline-offset-2"
                >
                  <span>Explore My Work</span>
                  <ArrowRight className="h-4 w-4" />
                </a>

                <a
                  href="#contact"
                  className="inline-flex min-h-[46px] items-center gap-2 rounded-lg border border-[#D4D4CE] bg-white px-5 py-3 text-sm font-medium text-[#141413] whitespace-nowrap transition-colors duration-150 hover:border-[#A8A8A1] hover:bg-[#F1F1ED] focus-visible:outline-2 focus-visible:outline-offset-2"
                >
                  <span>Contact Me</span>
                </a>
              </div>

              <div className="mt-10 flex flex-wrap items-center gap-x-2.5 gap-y-1.5 border-t border-[#E6E6E1] pt-6 text-sm text-[#5C5C57]">
                {profile.companyName && profile.companyUrl ? (
                  <>
                    <span>
                      Currently at{' '}
                      <a
                        href={profile.companyUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-0.5 font-medium text-[#141413] underline decoration-[#C9C9C2] underline-offset-4 transition-colors hover:text-[#1D4ED8] hover:decoration-[#1D4ED8]"
                      >
                        <span>{profile.companyName}</span>
                        <ArrowUpRight className="h-3.5 w-3.5" />
                      </a>
                    </span>
                    <span aria-hidden="true" className="text-[#C2C2BC]">·</span>
                  </>
                ) : null}
                <span>{profile.availability}</span>
                <span aria-hidden="true" className="text-[#C2C2BC]">·</span>
                <button
                  type="button"
                  onClick={() => setEditorOpen(true)}
                  className="inline-flex items-center gap-1.5 text-[#5C5C57] underline decoration-transparent underline-offset-4 transition-colors hover:text-[#141413] hover:decoration-[#C9C9C2]"
                >
                  <PenLine className="h-3.5 w-3.5" />
                  <span>Edit portfolio</span>
                </button>
              </div>
            </div>

            {/* Right column visual anchor */}
            <div className="lg:col-span-5">
              <div className="relative aspect-[4/5] w-full overflow-hidden rounded-2xl border border-[#E6E6E1] bg-[#ECECE8] shadow-[0_18px_48px_-24px_rgba(20,20,19,0.22)] lg:h-[500px] lg:aspect-auto">
                {!heroImageError && profile.heroImageUrl ? (
                  <img
                    src={profile.heroImageUrl}
                    alt={`Portrait of ${profile.name}`}
                    referrerPolicy="no-referrer"
                    onError={() => setHeroImageError(true)}
                    className="h-full w-full object-cover object-top"
                  />
                ) : (
                  <div className="flex h-full w-full flex-col justify-between bg-[#141413] p-8 text-[#F7F7F5]">
                    <p className="font-mono text-xs text-[#A3A39E]">{profile.location}</p>
                    <p className="font-display text-3xl font-semibold tracking-tight">
                      {profile.name}
                    </p>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Full-width metrics row below split */}
          <div className="mt-12 grid grid-cols-2 gap-x-8 gap-y-6 border-y border-[#E6E6E1] py-7 lg:mt-16 lg:grid-cols-4">
            {profile.metrics.map((metric) => (
              <div key={metric.id}>
                <p className="font-mono text-2xl font-medium tracking-tight text-[#141413] tabular-nums md:text-[28px]">
                  {metric.value}
                </p>
                <p className="mt-1 text-sm font-medium text-[#141413]">{metric.label}</p>
                <p className="mt-0.5 text-xs text-[#5C5C57]">
                  {metric.id === 'm1' && profile.companyUrl ? (
                    <a
                      href={profile.companyUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-0.5 underline decoration-[#C9C9C2] underline-offset-2 transition-colors hover:text-[#1D4ED8] hover:decoration-[#1D4ED8]"
                    >
                      <span>{metric.detail}</span>
                      <ArrowUpRight className="h-3 w-3" />
                    </a>
                  ) : (
                    metric.detail
                  )}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* Subtle Marquee Divider */}
        <div
          aria-hidden="true"
          className="overflow-hidden border-b border-[#E6E6E1] bg-white py-3.5 text-xs tracking-wide text-[#5C5C57]"
        >
          <div className="marquee-track">
            {[...MARQUEE_PHRASES, ...MARQUEE_PHRASES, ...MARQUEE_PHRASES, ...MARQUEE_PHRASES].map(
              (phrase, index) => (
                <span key={`${phrase}-${index}`} className="inline-flex items-center whitespace-nowrap">
                  <span className="px-6 font-medium">{phrase}</span>
                  <span className="text-[#C2C2BC]">·</span>
                </span>
              )
            )}
          </div>
        </div>

        {/* Selected Work Bento Grid */}
        <section id="work" className="mx-auto max-w-6xl scroll-mt-20 px-6 py-20 md:px-10 md:py-24">
          <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
            <div className="max-w-xl">
              <h2 className="font-display text-3xl font-bold tracking-tight text-[#141413] md:text-4xl">
                Selected work
              </h2>
              <p className="mt-2.5 text-[15px] leading-relaxed text-[#5C5C57]">
                Workflows and focus areas spanning eBay store management, AI-powered e-commerce, SEO, and daily catalog operations. Select any tile to read the full breakdown.
              </p>
            </div>

            {/* Interactive filter controls */}
            <div
              role="tablist"
              aria-label="Filter projects by discipline"
              className="inline-flex flex-wrap items-center gap-1 rounded-lg bg-[#ECECE8] p-1 self-start md:self-auto"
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
                    className={`rounded-md px-3 py-1.5 text-xs font-medium whitespace-nowrap shrink-0 transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-1 ${
                      isActive
                        ? 'bg-white text-[#141413] shadow-sm'
                        : 'text-[#5C5C57] hover:text-[#141413]'
                    }`}
                  >
                    {option}
                  </button>
                );
              })}
            </div>
          </div>

          {filteredProjects.length === 0 ? (
            <div className="mt-12 rounded-2xl border border-[#E6E6E1] bg-white px-6 py-16 text-center">
              <p className="font-display text-lg font-semibold text-[#141413]">
                No projects in this category yet
              </p>
              <p className="mt-1.5 text-sm text-[#5C5C57]">
                Switch back to all work or add a new case study in the editor.
              </p>
              <div className="mt-6 flex items-center justify-center gap-3">
                <button
                  type="button"
                  onClick={() => setActiveFilter('All')}
                  className="rounded-lg bg-[#141413] px-4 py-2 text-sm font-medium text-white hover:bg-[#2C2C2A]"
                >
                  Show all projects
                </button>
                <button
                  type="button"
                  onClick={() => setEditorOpen(true)}
                  className="rounded-lg border border-[#D8D8D2] bg-white px-4 py-2 text-sm font-medium text-[#141413] hover:bg-[#ECECE8]"
                >
                  Edit Portfolio
                </button>
              </div>
            </div>
          ) : (
            <div className="mt-12 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
              {filteredProjects.map((project) => {
                const spanWide = activeFilter === 'All' && project.featuredWide;
                return (
                  <article
                    key={project.id}
                    className={`group flex flex-col rounded-2xl border border-[#E6E6E1] bg-white p-4 transition-all duration-200 hover:border-[#C2C2BC] hover:shadow-[0_14px_34px_-18px_rgba(20,20,19,0.16)] ${
                      spanWide ? 'md:col-span-2 lg:col-span-2' : 'lg:col-span-1'
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => setSelectedProjectId(project.id)}
                      className="flex h-full w-full flex-col text-left focus-visible:outline-2 focus-visible:outline-offset-4"
                    >
                      <ProjectVisual
                        project={project}
                        aspectClass={spanWide ? 'aspect-[16/9]' : 'aspect-[4/3]'}
                        className="w-full"
                      />

                      <div className="mt-5 flex flex-1 flex-col justify-between px-1 pb-1">
                        <div>
                          <div className="flex items-center gap-2 text-xs text-[#5C5C57]">
                            <span>{project.category}</span>
                            <span aria-hidden="true">·</span>
                            <span className="font-mono tabular-nums">{project.year}</span>
                            <span aria-hidden="true">·</span>
                            <span className="truncate">{project.client}</span>
                          </div>

                          <div className="mt-2 flex items-start justify-between gap-4">
                            <h3 className="font-display text-xl font-semibold tracking-tight text-[#141413] transition-colors group-hover:text-[#1D4ED8]">
                              {project.title}
                            </h3>
                            <ArrowUpRight className="mt-1 h-4 w-4 shrink-0 text-[#8A8A84] transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-[#1D4ED8]" />
                          </div>

                          <p className="mt-1.5 max-w-2xl text-sm leading-relaxed text-[#5C5C57]">
                            {project.subtitle}
                          </p>
                        </div>
                      </div>
                    </button>
                  </article>
                );
              })}
            </div>
          )}
        </section>

        {/* Education & Certifications band */}
        <section className="bg-[#141413] text-[#F7F7F5]">
          <div className="mx-auto max-w-6xl px-6 py-20 md:px-10 md:py-24">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <h2 className="font-display text-3xl font-bold tracking-tight text-white md:text-4xl">
                  Education &amp; certifications
                </h2>
                <p className="mt-2 text-[15px] text-[#A3A39E]">
                  Academic foundation and government-backed e-commerce &amp; SEO training
                </p>
              </div>
            </div>

            <div className="mt-12 grid grid-cols-1 gap-8 md:grid-cols-3 md:gap-10">
              {profile.education.map((edu) => (
                <div
                  key={edu.id}
                  className="flex flex-col border-t border-[#2E2E2B] pt-6"
                >
                  <div className="flex items-center gap-2 text-xs text-[#A3A39E]">
                    <span className="font-mono tabular-nums">{edu.period}</span>
                    <span aria-hidden="true">·</span>
                    <span>{edu.status}</span>
                  </div>
                  <h3 className="mt-3 font-display text-xl font-semibold tracking-tight text-white">
                    {edu.program}
                  </h3>
                  <p className="mt-1.5 text-sm font-medium text-[#60A5FA]">
                    {edu.institution}
                  </p>
                  <p className="mt-3 text-sm leading-relaxed text-[#C9C9C4]">
                    {edu.detail}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* About & Capabilities */}
        <section id="about" className="mx-auto max-w-6xl scroll-mt-20 px-6 py-20 md:px-10 md:py-24">
          <div className="grid grid-cols-1 gap-14 lg:grid-cols-12 lg:gap-16">
            <div className="lg:col-span-5">
              <h2 className="font-display text-3xl font-bold tracking-tight text-[#141413] md:text-4xl">
                {profile.aboutHeading}
              </h2>

              <div className="mt-6 space-y-4 text-[15px] leading-[1.7] text-[#454540]">
                {profile.aboutParagraphs.map((paragraph, index) => (
                  <p key={index}>{paragraph}</p>
                ))}
              </div>

              <div className="mt-10 space-y-5 border-t border-[#E6E6E1] pt-8">
                {profile.principles.map((principle) => (
                  <div key={principle.number} className="flex gap-4">
                    <span className="font-mono text-xs font-medium text-[#1D4ED8] tabular-nums pt-0.5 shrink-0">
                      {principle.number}.
                    </span>
                    <div>
                      <h3 className="text-sm font-semibold text-[#141413]">{principle.title}</h3>
                      <p className="mt-1 text-sm leading-relaxed text-[#5C5C57]">
                        {principle.description}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="lg:col-span-7">
              <h3 className="font-display text-xl font-semibold tracking-tight text-[#141413]">
                Capabilities
              </h3>
              <div className="mt-6 divide-y divide-[#E6E6E1] border-y border-[#E6E6E1]">
                {profile.capabilities.map((cap) => (
                  <div
                    key={cap.number}
                    className="grid grid-cols-1 gap-3 py-6 sm:grid-cols-12 sm:gap-6"
                  >
                    <div className="sm:col-span-5">
                      <p className="font-display text-base font-semibold text-[#141413]">
                        <span className="mr-2 font-mono text-xs font-normal text-[#8A8A84] tabular-nums">
                          {cap.number}.
                        </span>
                        {cap.title}
                      </p>
                    </div>
                    <div className="sm:col-span-7">
                      <p className="text-sm leading-relaxed text-[#454540]">{cap.description}</p>
                      <p className="mt-2 text-xs text-[#5C5C57]">{cap.tools}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* Experience Ledger */}
        <section
          id="experience"
          className="border-t border-[#E6E6E1] bg-white scroll-mt-20"
        >
          <div className="mx-auto max-w-6xl px-6 py-20 md:px-10 md:py-24">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <h2 className="font-display text-3xl font-bold tracking-tight text-[#141413] md:text-4xl">
                  Experience
                </h2>
                <p className="mt-2 text-[15px] text-[#5C5C57]">
                  Current role at Visnetic Solutions and specialized training in AI e-commerce and SEO.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setEditorOpen(true)}
                className="self-start text-sm font-medium text-[#1D4ED8] transition-colors hover:text-[#1E40AF] sm:self-auto"
              >
                Update timeline
              </button>
            </div>

            <div className="mt-10 divide-y divide-[#E6E6E1] border-y border-[#E6E6E1]">
              {profile.experience.map((item) => (
                <div
                  key={item.id}
                  className="grid grid-cols-1 gap-3 py-7 md:grid-cols-12 md:gap-8"
                >
                  <p className="font-mono text-xs text-[#5C5C57] tabular-nums md:col-span-3 md:pt-1">
                    {item.period}
                  </p>
                  <div className="md:col-span-4">
                    <h3 className="font-display text-base font-semibold text-[#141413]">
                      {item.role}
                    </h3>
                    <p className="mt-0.5 text-sm text-[#5C5C57]">
                      {item.companyUrl ? (
                        <a
                          href={item.companyUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 font-medium text-[#1D4ED8] transition-colors hover:text-[#1E40AF] hover:underline underline-offset-4"
                        >
                          <span>{item.company}</span>
                          <ArrowUpRight className="h-3.5 w-3.5" />
                        </a>
                      ) : (
                        item.company
                      )}{' '}
                      <span aria-hidden="true">·</span> {item.location}
                    </p>
                  </div>
                  <p className="text-sm leading-relaxed text-[#454540] md:col-span-5">
                    {item.summary}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Contact Section */}
        <section id="contact" className="border-t border-[#E6E6E1] bg-[#F7F7F5] scroll-mt-20">
          <div className="mx-auto max-w-6xl px-6 py-20 md:px-10 md:py-24">
            <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:gap-16">
              <div className="lg:col-span-5">
                <h2 className="font-display text-3xl font-bold tracking-tight text-[#141413] md:text-4xl">
                  Let’s work together.
                </h2>
                <p className="mt-4 text-[15px] leading-relaxed text-[#454540]">
                  Looking for reliable eBay virtual assistance, AI-powered e-commerce support, or SEO optimization? Send a brief note and I’ll respond promptly.
                </p>

                <div className="mt-8 space-y-6 border-t border-[#E6E6E1] pt-6">
                  <div>
                    <p className="text-xs font-medium text-[#5C5C57]">Direct email</p>
                    <div className="mt-2 flex flex-wrap items-center gap-3">
                      <a
                        href={`mailto:${profile.email}`}
                        className="inline-flex items-center gap-2 font-display text-lg font-semibold text-[#141413] transition-colors hover:text-[#1D4ED8]"
                      >
                        <Mail className="h-4 w-4 text-[#5C5C57]" />
                        <span>{profile.email}</span>
                      </a>
                      <button
                        type="button"
                        onClick={handleCopyEmail}
                        className="inline-flex items-center gap-1.5 rounded-md border border-[#D8D8D2] bg-white px-2.5 py-1 text-xs font-medium text-[#141413] transition-colors hover:bg-[#ECECE8]"
                      >
                        {emailCopied ? (
                          <>
                            <Check className="h-3.5 w-3.5 text-[#1D4ED8]" />
                            <span>Copied</span>
                          </>
                        ) : (
                          <>
                            <Copy className="h-3.5 w-3.5 text-[#5C5C57]" />
                            <span>Copy</span>
                          </>
                        )}
                      </button>
                    </div>
                  </div>

                  {profile.phone && (
                    <div>
                      <p className="text-xs font-medium text-[#5C5C57]">Phone / WhatsApp</p>
                      <div className="mt-2 flex flex-wrap items-center gap-3">
                        <a
                          href={`tel:${profile.phone.replace(/\s+/g, '')}`}
                          className="inline-flex items-center gap-2 font-mono text-base font-medium tabular-nums text-[#141413] transition-colors hover:text-[#1D4ED8]"
                        >
                          <Phone className="h-4 w-4 text-[#5C5C57]" />
                          <span>{profile.phone}</span>
                        </a>
                        <button
                          type="button"
                          onClick={handleCopyPhone}
                          className="inline-flex items-center gap-1.5 rounded-md border border-[#D8D8D2] bg-white px-2.5 py-1 text-xs font-medium text-[#141413] transition-colors hover:bg-[#ECECE8]"
                        >
                          {phoneCopied ? (
                            <>
                              <Check className="h-3.5 w-3.5 text-[#1D4ED8]" />
                              <span>Copied</span>
                            </>
                          ) : (
                            <>
                              <Copy className="h-3.5 w-3.5 text-[#5C5C57]" />
                              <span>Copy</span>
                            </>
                          )}
                        </button>
                      </div>
                    </div>
                  )}
                </div>

                <div className="mt-8 flex flex-wrap items-center gap-6 text-sm font-medium text-[#5C5C57]">
                  <a
                    href={profile.socials.linkedin}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 transition-colors hover:text-[#141413]"
                  >
                    <span>LinkedIn</span>
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </a>
                  <a
                    href={profile.socials.facebook}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 transition-colors hover:text-[#141413]"
                  >
                    <span>Facebook</span>
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </a>
                </div>
              </div>

              <div className="lg:col-span-7">
                <form
                  onSubmit={handleContactSubmit}
                  noValidate
                  className="rounded-2xl border border-[#E6E6E1] bg-white p-6 md:p-8"
                >
                  <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                    <div>
                      <label htmlFor="contact-name" className="block text-xs font-medium text-[#5C5C57]">
                        Name
                      </label>
                      <input
                        id="contact-name"
                        type="text"
                        value={contactName}
                        onChange={(e) => setContactName(e.target.value)}
                        placeholder="Your name"
                        className="mt-1.5 w-full rounded-lg border border-[#D8D8D2] bg-[#F7F7F5] px-3.5 py-2.5 text-sm text-[#141413] placeholder:text-[#8A8A84] focus:border-[#1D4ED8] focus:bg-white focus:outline-none"
                      />
                    </div>
                    <div>
                      <label htmlFor="contact-email" className="block text-xs font-medium text-[#5C5C57]">
                        Email
                      </label>
                      <input
                        id="contact-email"
                        type="email"
                        value={contactEmail}
                        onChange={(e) => setContactEmail(e.target.value)}
                        placeholder="you@company.com"
                        className="mt-1.5 w-full rounded-lg border border-[#D8D8D2] bg-[#F7F7F5] px-3.5 py-2.5 text-sm text-[#141413] placeholder:text-[#8A8A84] focus:border-[#1D4ED8] focus:bg-white focus:outline-none"
                      />
                    </div>
                  </div>

                  <div className="mt-5">
                    <label htmlFor="contact-topic" className="block text-xs font-medium text-[#5C5C57]">
                      Inquiry type
                    </label>
                    <select
                      id="contact-topic"
                      value={contactTopic}
                      onChange={(e) => setContactTopic(e.target.value)}
                      className="mt-1.5 w-full rounded-lg border border-[#D8D8D2] bg-[#F7F7F5] px-3.5 py-2.5 text-sm text-[#141413] focus:border-[#1D4ED8] focus:bg-white focus:outline-none"
                    >
                      <option value="eBay store management">eBay store management</option>
                      <option value="Product listing & SEO">Product listing &amp; SEO</option>
                      <option value="AI e-commerce workflow">AI e-commerce workflow</option>
                      <option value="Virtual assistant role">Virtual assistant role</option>
                      <option value="General inquiry">General inquiry</option>
                    </select>
                  </div>

                  <div className="mt-5">
                    <label htmlFor="contact-message" className="block text-xs font-medium text-[#5C5C57]">
                      Project details
                    </label>
                    <textarea
                      id="contact-message"
                      rows={4}
                      value={contactMessage}
                      onChange={(e) => setContactMessage(e.target.value)}
                      placeholder="Share a quick overview, timeline, and what you’re looking to achieve."
                      className="mt-1.5 w-full rounded-lg border border-[#D8D8D2] bg-[#F7F7F5] px-3.5 py-2.5 text-sm text-[#141413] placeholder:text-[#8A8A84] focus:border-[#1D4ED8] focus:bg-white focus:outline-none"
                    />
                  </div>

                  {formError && (
                    <p role="alert" className="mt-4 text-sm text-red-700">
                      {formError}
                    </p>
                  )}

                  {lastSubmitted && !formError && (
                    <div
                      role="status"
                      className="mt-4 rounded-lg border border-[#BFDBFE] bg-[#EFF6FF] px-4 py-3 text-sm text-[#1E3A8A]"
                    >
                      Thanks, {lastSubmitted.name}. Your message about {lastSubmitted.topic.toLowerCase()} was saved locally on {lastSubmitted.submittedAt}. You can also reach out directly at{' '}
                      <a href={`mailto:${profile.email}`} className="font-medium underline">
                        {profile.email}
                      </a>
                      .
                    </div>
                  )}

                  <div className="mt-6 flex flex-wrap items-center justify-between gap-4">
                    <button
                      type="submit"
                      className="inline-flex min-h-[44px] items-center justify-center rounded-lg bg-[#1D4ED8] px-6 py-2.5 text-sm font-medium text-white whitespace-nowrap transition-colors duration-150 hover:bg-[#1E40AF] focus-visible:outline-2 focus-visible:outline-offset-2"
                    >
                      Send Message
                    </button>
                    <p className="text-xs text-[#5C5C57]">
                      Replies typically within 2 business days.
                    </p>
                  </div>
                </form>

                {inquiries.length > 0 && (
                  <p className="mt-3 text-xs text-[#5C5C57]">
                    {inquiries.length} {inquiries.length === 1 ? 'note' : 'notes'} saved in this browser.
                  </p>
                )}
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* Quiet Footer */}
      <footer className="border-t border-[#E6E6E1] bg-white">
        <div className="mx-auto flex max-w-6xl flex-col gap-4 px-6 py-8 text-xs text-[#5C5C57] sm:flex-row sm:items-center sm:justify-between md:px-10">
          <p>
            © {currentYear} {profile.name} <span aria-hidden="true">·</span> {profile.location}
          </p>
          <div className="flex flex-wrap items-center gap-6">
            <a href="#work" className="transition-colors hover:text-[#141413]">
              Work
            </a>
            <a href="#about" className="transition-colors hover:text-[#141413]">
              About
            </a>
            <a href="#experience" className="transition-colors hover:text-[#141413]">
              Experience
            </a>
            <button
              type="button"
              onClick={() => setEditorOpen(true)}
              className="transition-colors hover:text-[#1D4ED8]"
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
