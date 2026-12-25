import { ChangeEvent, useEffect, useState } from 'react';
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

const CATEGORIES: ProjectCategory[] = ['eBay', 'AI E-Commerce', 'SEO', 'Operations'];

export function EditPortfolioDrawer({
  isOpen,
  onClose,
  profile,
  onUpdate,
  onReset,
}: EditPortfolioDrawerProps) {
  const [activeTab, setActiveTab] = useState<EditorTab>('profile');
  const [confirmReset, setConfirmReset] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener('keydown', handleKeyDown);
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
      title: 'New Showcase Item',
      subtitle: 'Short one-line overview describing the store task or workflow.',
      category: 'eBay',
      year: String(new Date().getFullYear()),
      client: 'Visnetic Solutions',
      role: 'eBay Virtual Assistant',
      duration: '4 weeks',
      summary:
        'Describe the store goals, research process, optimization steps, or results achieved.',
      challenge: 'Outline the main store or visibility challenge addressed.',
      solution: 'Explain how your eBay, AI, or SEO process solved the challenge.',
      deliverables: ['Product Research', 'SEO Listing Optimization', 'Store Reporting'],
      outcomes: [
        { label: 'Focus', value: 'eBay', context: 'Replace with a key detail from your work' },
      ],
      imageAlt: 'Abstract cobalt geometric grid representing the new case study',
      visualVariant: 'cobalt-grid',
      featuredWide: false,
    };
    onUpdate({ ...profile, projects: [newProject, ...profile.projects] });
  };

  const removeProject = (id: string) => {
    onUpdate({ ...profile, projects: profile.projects.filter((p) => p.id !== id) });
  };

  const handleProjectImageUpload = (id: string, event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    if (file.size > 2 * 1024 * 1024) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        updateProject(id, { imageUrl: reader.result });
      }
    };
    reader.readAsDataURL(file);
  };

  const handleHeroImageUpload = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    if (file.size > 2 * 1024 * 1024) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        updateField('heroImageUrl', reader.result);
      }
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
      period: `${new Date().getFullYear()} – Present`,
      role: 'New Role Title',
      company: 'Company Name',
      location: 'Remote',
      summary: 'One crisp sentence summarizing your responsibility and measurable impact.',
    };
    onUpdate({ ...profile, experience: [next, ...profile.experience] });
  };

  const removeExperience = (id: string) => {
    onUpdate({ ...profile, experience: profile.experience.filter((e) => e.id !== id) });
  };

  const inputClass =
    'mt-1.5 w-full rounded-lg border border-[#D8D8D2] bg-white px-3 py-2 text-sm text-[#141413] placeholder:text-[#8A8A84] focus:border-[#1D4ED8] focus:outline-none';
  const labelClass = 'block text-xs font-medium text-[#5C5C57]';

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Edit portfolio content"
      className="fixed inset-0 z-50 flex justify-end bg-[#141413]/50 backdrop-blur-[2px]"
      onClick={onClose}
    >
      <div
        className="flex h-full w-full max-w-xl flex-col bg-[#F7F7F5] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Drawer header */}
        <div className="flex items-center justify-between border-b border-[#E6E6E1] bg-white px-6 py-4">
          <div>
            <h2 className="font-display text-lg font-semibold text-[#141413]">Edit Portfolio</h2>
            <p className="text-xs text-[#5C5C57]">Changes save automatically in your browser.</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close editor"
            className="inline-flex h-10 w-10 items-center justify-center rounded-lg text-[#141413] transition-colors hover:bg-[#ECECE8]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Segmented tabs */}
        <div className="border-b border-[#E6E6E1] bg-white px-6 py-3">
          <div className="inline-flex items-center gap-1 rounded-lg bg-[#ECECE8] p-1">
            {(['profile', 'projects', 'experience'] as EditorTab[]).map((tab) => (
              <button
                key={tab}
                type="button"
                onClick={() => setActiveTab(tab)}
                className={`rounded-md px-3.5 py-1.5 text-xs font-medium capitalize whitespace-nowrap transition-colors ${
                  activeTab === tab
                    ? 'bg-white text-[#141413] shadow-sm'
                    : 'text-[#5C5C57] hover:text-[#141413]'
                }`}
              >
                {tab}
              </button>
            ))}
          </div>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto px-6 py-6">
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
                <label htmlFor="edit-role" className={labelClass}>
                  Role / discipline
                </label>
                <input
                  id="edit-role"
                  type="text"
                  value={profile.role}
                  onChange={(e) => updateField('role', e.target.value)}
                  className={inputClass}
                />
              </div>

              <div>
                <label htmlFor="edit-headline" className={labelClass}>
                  Hero headline
                </label>
                <input
                  id="edit-headline"
                  type="text"
                  value={profile.heroHeadline}
                  onChange={(e) => updateField('heroHeadline', e.target.value)}
                  className={inputClass}
                />
              </div>

              <div>
                <label htmlFor="edit-lead" className={labelClass}>
                  Hero introduction
                </label>
                <textarea
                  id="edit-lead"
                  rows={3}
                  value={profile.heroLead}
                  onChange={(e) => updateField('heroLead', e.target.value)}
                  className={inputClass}
                />
              </div>

              <div>
                <label htmlFor="edit-availability" className={labelClass}>
                  Availability note
                </label>
                <input
                  id="edit-availability"
                  type="text"
                  value={profile.availability}
                  onChange={(e) => updateField('availability', e.target.value)}
                  className={inputClass}
                />
              </div>

              <div>
                <span className={labelClass}>Hero photo (max 2 MB)</span>
                <label className="mt-1.5 inline-flex cursor-pointer items-center gap-2 rounded-lg border border-[#D8D8D2] bg-white px-3.5 py-2 text-xs font-medium text-[#141413] transition-colors hover:bg-[#ECECE8]">
                  <Upload className="h-3.5 w-3.5" />
                  <span>Upload custom image</span>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleHeroImageUpload}
                    className="sr-only"
                  />
                </label>
              </div>

              <div className="border-t border-[#E6E6E1] pt-5">
                <h3 className="text-sm font-semibold text-[#141413]">Social links</h3>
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
                className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-[#1D4ED8] px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-[#1E40AF]"
              >
                <Plus className="h-4 w-4" />
                <span>Add new project</span>
              </button>

              <div className="divide-y divide-[#E6E6E1]">
                {profile.projects.map((project) => (
                  <div key={project.id} className="space-y-3 py-6 first:pt-2">
                    <div className="flex items-start justify-between gap-3">
                      <h3 className="font-display text-base font-semibold text-[#141413]">
                        {project.title || 'Untitled project'}
                      </h3>
                      <button
                        type="button"
                        onClick={() => removeProject(project.id)}
                        aria-label={`Remove ${project.title}`}
                        className="inline-flex h-8 w-8 items-center justify-center rounded-md text-[#5C5C57] transition-colors hover:bg-red-50 hover:text-red-700"
                      >
                        <Trash2 className="h-4 w-4" />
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
                        <label className={labelClass}>Client</label>
                        <input
                          type="text"
                          value={project.client}
                          onChange={(e) => updateProject(project.id, { client: e.target.value })}
                          className={inputClass}
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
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
                      <div>
                        <label className={labelClass}>Year</label>
                        <input
                          type="text"
                          value={project.year}
                          onChange={(e) => updateProject(project.id, { year: e.target.value })}
                          className={inputClass}
                        />
                      </div>
                      <div className="col-span-2 sm:col-span-1">
                        <label className={labelClass}>Role</label>
                        <input
                          type="text"
                          value={project.role}
                          onChange={(e) => updateProject(project.id, { role: e.target.value })}
                          className={inputClass}
                        />
                      </div>
                    </div>

                    <div>
                      <label className={labelClass}>Subtitle</label>
                      <input
                        type="text"
                        value={project.subtitle}
                        onChange={(e) => updateProject(project.id, { subtitle: e.target.value })}
                        className={inputClass}
                      />
                    </div>

                    <div>
                      <label className={labelClass}>Case study summary</label>
                      <textarea
                        rows={2}
                        value={project.summary}
                        onChange={(e) => updateProject(project.id, { summary: e.target.value })}
                        className={inputClass}
                      />
                    </div>

                    <div className="flex flex-wrap items-center gap-3 pt-1">
                      <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-[#D8D8D2] bg-white px-3 py-1.5 text-xs font-medium text-[#141413] transition-colors hover:bg-[#ECECE8]">
                        <Upload className="h-3.5 w-3.5" />
                        <span>Upload cover</span>
                        <input
                          type="file"
                          accept="image/*"
                          onChange={(e) => handleProjectImageUpload(project.id, e)}
                          className="sr-only"
                        />
                      </label>

                      <button
                        type="button"
                        onClick={() =>
                          updateProject(project.id, { featuredWide: !project.featuredWide })
                        }
                        className={`rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors ${
                          project.featuredWide
                            ? 'border-[#141413] bg-[#141413] text-white'
                            : 'border-[#D8D8D2] bg-white text-[#5C5C57] hover:text-[#141413]'
                        }`}
                      >
                        {project.featuredWide ? 'Wide card' : 'Compact card'}
                      </button>
                    </div>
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
                className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-[#1D4ED8] px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-[#1E40AF]"
              >
                <Plus className="h-4 w-4" />
                <span>Add experience entry</span>
              </button>

              <div className="divide-y divide-[#E6E6E1]">
                {profile.experience.map((entry) => (
                  <div key={entry.id} className="space-y-3 py-6 first:pt-2">
                    <div className="flex items-start justify-between gap-3">
                      <h3 className="font-display text-base font-semibold text-[#141413]">
                        {entry.company || 'Untitled role'}
                      </h3>
                      <button
                        type="button"
                        onClick={() => removeExperience(entry.id)}
                        aria-label={`Remove ${entry.company}`}
                        className="inline-flex h-8 w-8 items-center justify-center rounded-md text-[#5C5C57] transition-colors hover:bg-red-50 hover:text-red-700"
                      >
                        <Trash2 className="h-4 w-4" />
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
        <div className="flex items-center justify-between border-t border-[#E6E6E1] bg-white px-6 py-4">
          {confirmReset ? (
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  onReset();
                  setConfirmReset(false);
                }}
                className="rounded-lg bg-red-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-red-700"
              >
                Confirm reset
              </button>
              <button
                type="button"
                onClick={() => setConfirmReset(false)}
                className="rounded-lg px-2.5 py-1.5 text-xs font-medium text-[#5C5C57] hover:text-[#141413]"
              >
                Cancel
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setConfirmReset(true)}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-[#5C5C57] transition-colors hover:text-[#141413]"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>Reset defaults</span>
            </button>
          )}

          <button
            type="button"
            onClick={onClose}
            className="rounded-lg bg-[#141413] px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-[#2C2C2A]"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
}
