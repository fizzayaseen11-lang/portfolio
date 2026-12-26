import { ChangeEvent, useEffect, useRef, useState } from 'react';
import { Plus, RotateCcw, Trash2, Upload, X } from 'lucide-react';
import {
  ExperienceItem,
  ProfileData,
  ProjectCategory,
  ProjectItem,
} from '../types/portfolio';

interface EditPortfolioDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  profile: ProfileData;
  onUpdate: (next: ProfileData) => void;
  onReset: () => void;
}

type EditorTab = 'profile' | 'projects' | 'experience';

const CATEGORIES: ProjectCategory[] = ['eBay', 'AI E-Commerce', 'SEO'];

export function EditPortfolioDrawer({
  isOpen,
  onClose,
  profile,
  onUpdate,
  onReset,
}: EditPortfolioDrawerProps) {
  const [activeTab, setActiveTab] = useState<EditorTab>('profile');
  const [confirmReset, setConfirmReset] = useState(false);
  const [uploadError, setUploadError] = useState('');
  const closeButtonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!isOpen) return;
    const previouslyFocused = document.activeElement as HTMLElement | null;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    window.setTimeout(() => {
      closeButtonRef.current?.focus();
    }, 0);

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', handleKeyDown);
      previouslyFocused?.focus?.();
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const updateField = <K extends keyof ProfileData>(key: K, value: ProfileData[K]) => {
    onUpdate({ ...profile, [key]: value });
  };

  const updateProject = (id: string, patch: Partial<ProjectItem>) => {
    onUpdate({
      ...profile,
      projects: profile.projects.map((p) => (p.id === id ? { ...p, ...patch } : p)),
    });
  };

  const addProject = () => {
    const newProject: ProjectItem = {
      id: `project-${Date.now()}`,
      title: 'New Work Entry',
      subtitle: 'Brief one-line overview.',
      category: 'eBay',
      year: String(new Date().getFullYear()),
      client: 'Visnetic Solutions',
      role: 'Virtual Assistant for eBay',
      duration: 'Ongoing',
      problem: 'Describe the store or business problem addressed.',
      tools: 'List the real tools or methods used.',
      result: 'Share the factual outcome.',
      summary: 'Add concise background details for the full view.',
      solution: 'Explain how the work was executed.',
      deliverables: ['Product Research', 'Listing Management'],
      outcomes: [
        { label: 'Focus', value: 'eBay', context: 'Add a factual note' },
      ],
      imageAlt: 'Structured grid illustration representing the new project entry',
      visualVariant: 'cobalt-grid',
      featuredWide: false,
      liveUrl: 'https://visneticsolutions.com',
      liveLinkLabel: 'Visit link',
    };
    onUpdate({ ...profile, projects: [newProject, ...profile.projects] });
  };

  const removeProject = (id: string) => {
    onUpdate({ ...profile, projects: profile.projects.filter((p) => p.id !== id) });
  };

  const readImageFile = (event: ChangeEvent<HTMLInputElement>, onSuccess: (dataUrl: string) => void) => {
    const file = event.target.files?.[0];
    if (!file) return;
    if (file.size > 2 * 1024 * 1024) {
      setUploadError('Please select an image smaller than 2 MB.');
      return;
    }
    setUploadError('');
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        onSuccess(reader.result);
      }
    };
    reader.onerror = () => {
      setUploadError('Could not read the selected image file.');
    };
    reader.readAsDataURL(file);
  };

  const updateExperience = (id: string, patch: Partial<ExperienceItem>) => {
    onUpdate({
      ...profile,
      experience: profile.experience.map((e) => (e.id === id ? { ...e, ...patch } : e)),
    });
  };

  const addExperience = () => {
    const next: ExperienceItem = {
      id: `exp-${Date.now()}`,
      period: `${new Date().getFullYear()}`,
      role: 'New Role',
      company: 'Organization Name',
      location: 'Bahawalnagar',
      summary: 'Brief factual summary of responsibilities.',
    };
    onUpdate({ ...profile, experience: [next, ...profile.experience] });
  };

  const removeExperience = (id: string) => {
    onUpdate({ ...profile, experience: profile.experience.filter((e) => e.id !== id) });
  };

  const inputClass =
    'mt-1.5 min-h-[44px] w-full rounded-lg border border-[#D6D3D1] bg-white px-3.5 py-2.5 text-base text-[#18181B] placeholder:text-[#71717A] focus:border-accent focus:outline-none dark:border-[#3F3F46] dark:bg-[#1E1E22] dark:text-[#F4F4F5] dark:placeholder:text-[#71717A] dark:focus:border-accent-light sm:min-h-[40px] sm:py-2 sm:text-sm';
  const labelClass = 'block text-xs font-medium text-[#52525B] dark:text-[#A1A1AA]';

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Edit portfolio content"
      className="fixed inset-0 z-50 flex justify-end bg-[#18181B]/60 backdrop-blur-[2px]"
      onClick={onClose}
    >
      <div
        className="flex h-full w-full max-w-full flex-col bg-[#FAFAF9] shadow-2xl dark:bg-[#111114] dark:ring-1 dark:ring-[#27272A] sm:max-w-xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Drawer header */}
        <div className="flex items-center justify-between border-b border-[#E7E5E4] bg-white px-5 py-4 dark:border-[#27272A] dark:bg-[#161619] sm:px-6">
          <div>
            <h2 className="font-display text-lg font-semibold text-[#18181B] dark:text-[#F4F4F5]">
              Edit Portfolio
            </h2>
            <p className="text-xs text-[#52525B] dark:text-[#A1A1AA]">
              Changes save automatically in your browser.
            </p>
          </div>
          <button
            ref={closeButtonRef}
            type="button"
            onClick={onClose}
            aria-label="Close editor"
            className="inline-flex h-11 w-11 items-center justify-center rounded-lg text-[#18181B] transition-colors hover:bg-[#F4F4F3] focus-visible:outline-2 focus-visible:outline-offset-2 dark:text-[#F4F4F5] dark:hover:bg-[#232327] sm:h-10 sm:w-10"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        {/* Segmented tabs */}
        <div className="border-b border-[#E7E5E4] bg-white px-5 py-3 dark:border-[#27272A] dark:bg-[#161619] sm:px-6">
          <div
            role="tablist"
            aria-label="Editor sections"
            className="inline-flex w-full items-center gap-1 rounded-lg bg-[#F4F4F3] p-1 dark:bg-[#232327] sm:w-auto"
          >
            {(['profile', 'projects', 'experience'] as EditorTab[]).map((tab) => (
              <button
                key={tab}
                type="button"
                role="tab"
                aria-selected={activeTab === tab}
                onClick={() => setActiveTab(tab)}
                className={`min-h-[38px] flex-1 rounded-md px-3.5 py-1.5 text-xs font-medium capitalize whitespace-nowrap transition-colors focus-visible:outline-2 focus-visible:outline-offset-1 sm:flex-none ${
                  activeTab === tab
                    ? 'bg-accent text-white shadow-sm'
                    : 'text-[#52525B] hover:text-[#18181B] dark:text-[#A1A1AA] dark:hover:text-white'
                }`}
              >
                {tab}
              </button>
            ))}
          </div>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto px-5 py-6 sm:px-6">
          {uploadError && (
            <p
              role="alert"
              className="mb-4 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-800 dark:border-red-900 dark:bg-red-950/50 dark:text-red-200"
            >
              {uploadError}
            </p>
          )}

          {activeTab === 'profile' && (
            <div className="space-y-5">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="edit-name" className={labelClass}>
                    Full name
                  </label>
                  <input
                    id="edit-name"
                    type="text"
                    value={profile.name}
                    onChange={(e) => updateField('name', e.target.value)}
                    className={inputClass}
                  />
                </div>
                <div>
                  <label htmlFor="edit-email" className={labelClass}>
                    Email address
                  </label>
                  <input
                    id="edit-email"
                    type="email"
                    value={profile.email}
                    onChange={(e) => updateField('email', e.target.value)}
                    className={inputClass}
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="edit-phone" className={labelClass}>
                    Phone number
                  </label>
                  <input
                    id="edit-phone"
                    type="tel"
                    value={profile.phone}
                    onChange={(e) => updateField('phone', e.target.value)}
                    className={inputClass}
                  />
                </div>
                <div>
                  <label htmlFor="edit-location" className={labelClass}>
                    Location
                  </label>
                  <input
                    id="edit-location"
                    type="text"
                    value={profile.location}
                    onChange={(e) => updateField('location', e.target.value)}
                    className={inputClass}
                  />
                </div>
              </div>

              <div>
                <label htmlFor="edit-headline" className={labelClass}>
                  One-line introduction
                </label>
                <textarea
                  id="edit-headline"
                  rows={2}
                  value={profile.heroHeadline}
                  onChange={(e) => updateField('heroHeadline', e.target.value)}
                  className={inputClass}
                />
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="edit-company" className={labelClass}>
                    Company name
                  </label>
                  <input
                    id="edit-company"
                    type="text"
                    value={profile.companyName ?? ''}
                    onChange={(e) => updateField('companyName', e.target.value)}
                    className={inputClass}
                  />
                </div>
                <div>
                  <label htmlFor="edit-company-url" className={labelClass}>
                    Company URL
                  </label>
                  <input
                    id="edit-company-url"
                    type="url"
                    value={profile.companyUrl ?? ''}
                    onChange={(e) => updateField('companyUrl', e.target.value)}
                    className={inputClass}
                  />
                </div>
              </div>

              <div>
                <span className={labelClass}>Portrait image (max 2 MB)</span>
                <label className="mt-1.5 inline-flex min-h-[44px] cursor-pointer items-center gap-2 rounded-lg border border-[#D6D3D1] bg-white px-4 py-2 text-xs font-medium text-[#18181B] transition-colors hover:bg-[#F4F4F3] dark:border-[#3F3F46] dark:bg-[#1E1E22] dark:text-[#F4F4F5] dark:hover:bg-[#27272A]">
                  <Upload className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Upload custom image</span>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) =>
                      readImageFile(e, (url) => updateField('heroImageUrl', url))
                    }
                    className="sr-only"
                  />
                </label>
              </div>

              <div className="border-t border-[#E7E5E4] pt-5 dark:border-[#27272A]">
                <h3 className="text-sm font-semibold text-[#18181B] dark:text-[#F4F4F5]">
                  Social links
                </h3>
                <div className="mt-3 space-y-3">
                  <div>
                    <label htmlFor="edit-linkedin" className={labelClass}>
                      LinkedIn URL
                    </label>
                    <input
                      id="edit-linkedin"
                      type="url"
                      value={profile.socials.linkedin}
                      onChange={(e) =>
                        updateField('socials', { ...profile.socials, linkedin: e.target.value })
                      }
                      className={inputClass}
                    />
                  </div>
                  <div>
                    <label htmlFor="edit-facebook" className={labelClass}>
                      Facebook URL
                    </label>
                    <input
                      id="edit-facebook"
                      type="url"
                      value={profile.socials.facebook}
                      onChange={(e) =>
                        updateField('socials', { ...profile.socials, facebook: e.target.value })
                      }
                      className={inputClass}
                    />
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'projects' && (
            <div className="space-y-6">
              <button
                type="button"
                onClick={addProject}
                className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-lg bg-accent px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-accent-hover focus-visible:outline-2 focus-visible:outline-offset-2"
              >
                <Plus className="h-4 w-4" aria-hidden="true" />
                <span>Add new card</span>
              </button>

              <div className="divide-y divide-[#E7E5E4] dark:divide-[#27272A]">
                {profile.projects.map((project) => (
                  <div key={project.id} className="space-y-3 py-6 first:pt-2">
                    <div className="flex items-start justify-between gap-3">
                      <h3 className="font-display text-base font-semibold text-[#18181B] dark:text-[#F4F4F5]">
                        {project.title || 'Untitled card'}
                      </h3>
                      <button
                        type="button"
                        onClick={() => removeProject(project.id)}
                        aria-label={`Remove ${project.title}`}
                        className="inline-flex h-10 w-10 items-center justify-center rounded-md text-[#52525B] transition-colors hover:bg-red-50 hover:text-red-700 dark:text-[#A1A1AA] dark:hover:bg-red-950/50 dark:hover:text-red-300"
                      >
                        <Trash2 className="h-4 w-4" aria-hidden="true" />
                      </button>
                    </div>

                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                      <div>
                        <label className={labelClass}>Title</label>
                        <input
                          type="text"
                          value={project.title}
                          onChange={(e) => updateProject(project.id, { title: e.target.value })}
                          className={inputClass}
                        />
                      </div>
                      <div>
                        <label className={labelClass}>Category</label>
                        <select
                          value={project.category}
                          onChange={(e) =>
                            updateProject(project.id, {
                              category: e.target.value as ProjectCategory,
                            })
                          }
                          className={inputClass}
                        >
                          {CATEGORIES.map((cat) => (
                            <option key={cat} value={cat}>
                              {cat}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>

                    <div>
                      <label className={labelClass}>Problem</label>
                      <textarea
                        rows={2}
                        value={project.problem}
                        onChange={(e) => updateProject(project.id, { problem: e.target.value })}
                        className={inputClass}
                      />
                    </div>

                    <div>
                      <label className={labelClass}>My role</label>
                      <input
                        type="text"
                        value={project.role}
                        onChange={(e) => updateProject(project.id, { role: e.target.value })}
                        className={inputClass}
                      />
                    </div>

                    <div>
                      <label className={labelClass}>Tools</label>
                      <input
                        type="text"
                        value={project.tools}
                        onChange={(e) => updateProject(project.id, { tools: e.target.value })}
                        className={inputClass}
                      />
                    </div>

                    <div>
                      <label className={labelClass}>Result</label>
                      <textarea
                        rows={2}
                        value={project.result}
                        onChange={(e) => updateProject(project.id, { result: e.target.value })}
                        className={inputClass}
                      />
                    </div>

                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                      <div>
                        <label className={labelClass}>Live link URL</label>
                        <input
                          type="url"
                          value={project.liveUrl}
                          onChange={(e) => updateProject(project.id, { liveUrl: e.target.value })}
                          className={inputClass}
                        />
                      </div>
                      <div>
                        <label className={labelClass}>Link label</label>
                        <input
                          type="text"
                          value={project.liveLinkLabel}
                          onChange={(e) =>
                            updateProject(project.id, { liveLinkLabel: e.target.value })
                          }
                          className={inputClass}
                        />
                      </div>
                    </div>

                    <label className="inline-flex min-h-[40px] cursor-pointer items-center gap-1.5 rounded-lg border border-[#D6D3D1] bg-white px-3 py-1.5 text-xs font-medium text-[#18181B] transition-colors hover:bg-[#F4F4F3] dark:border-[#3F3F46] dark:bg-[#1E1E22] dark:text-[#F4F4F5] dark:hover:bg-[#27272A]">
                      <Upload className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Upload cover image</span>
                      <input
                        type="file"
                        accept="image/*"
                        onChange={(e) =>
                          readImageFile(e, (url) => updateProject(project.id, { imageUrl: url }))
                        }
                        className="sr-only"
                      />
                    </label>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTab === 'experience' && (
            <div className="space-y-6">
              <button
                type="button"
                onClick={addExperience}
                className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-lg bg-accent px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-accent-hover focus-visible:outline-2 focus-visible:outline-offset-2"
              >
                <Plus className="h-4 w-4" aria-hidden="true" />
                <span>Add experience entry</span>
              </button>

              <div className="divide-y divide-[#E7E5E4] dark:divide-[#27272A]">
                {profile.experience.map((entry) => (
                  <div key={entry.id} className="space-y-3 py-6 first:pt-2">
                    <div className="flex items-start justify-between gap-3">
                      <h3 className="font-display text-base font-semibold text-[#18181B] dark:text-[#F4F4F5]">
                        {entry.company || 'Untitled role'}
                      </h3>
                      <button
                        type="button"
                        onClick={() => removeExperience(entry.id)}
                        aria-label={`Remove ${entry.company}`}
                        className="inline-flex h-10 w-10 items-center justify-center rounded-md text-[#52525B] transition-colors hover:bg-red-50 hover:text-red-700 dark:text-[#A1A1AA] dark:hover:bg-red-950/50 dark:hover:text-red-300"
                      >
                        <Trash2 className="h-4 w-4" aria-hidden="true" />
                      </button>
                    </div>

                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                      <div>
                        <label className={labelClass}>Role</label>
                        <input
                          type="text"
                          value={entry.role}
                          onChange={(e) => updateExperience(entry.id, { role: e.target.value })}
                          className={inputClass}
                        />
                      </div>
                      <div>
                        <label className={labelClass}>Company</label>
                        <input
                          type="text"
                          value={entry.company}
                          onChange={(e) => updateExperience(entry.id, { company: e.target.value })}
                          className={inputClass}
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className={labelClass}>Period</label>
                        <input
                          type="text"
                          value={entry.period}
                          onChange={(e) => updateExperience(entry.id, { period: e.target.value })}
                          className={inputClass}
                        />
                      </div>
                      <div>
                        <label className={labelClass}>Location</label>
                        <input
                          type="text"
                          value={entry.location}
                          onChange={(e) => updateExperience(entry.id, { location: e.target.value })}
                          className={inputClass}
                        />
                      </div>
                    </div>

                    <div>
                      <label className={labelClass}>Summary</label>
                      <textarea
                        rows={2}
                        value={entry.summary}
                        onChange={(e) => updateExperience(entry.id, { summary: e.target.value })}
                        className={inputClass}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Drawer footer */}
        <div className="flex items-center justify-between border-t border-[#E7E5E4] bg-white px-5 py-4 dark:border-[#27272A] dark:bg-[#161619] sm:px-6">
          {confirmReset ? (
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  onReset();
                  setConfirmReset(false);
                }}
                className="min-h-[38px] rounded-lg bg-red-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-red-700"
              >
                Confirm reset
              </button>
              <button
                type="button"
                onClick={() => setConfirmReset(false)}
                className="min-h-[38px] rounded-lg px-2.5 py-1.5 text-xs font-medium text-[#52525B] hover:text-[#18181B] dark:text-[#A1A1AA] dark:hover:text-white"
              >
                Cancel
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setConfirmReset(true)}
              className="inline-flex min-h-[38px] items-center gap-1.5 text-xs font-medium text-[#52525B] transition-colors hover:text-[#18181B] dark:text-[#A1A1AA] dark:hover:text-white"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Reset defaults</span>
            </button>
          )}

          <button
            type="button"
            onClick={onClose}
            className="min-h-[44px] rounded-lg bg-accent px-5 py-2 text-sm font-medium text-white transition-colors hover:bg-accent-hover sm:min-h-[40px]"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
}
