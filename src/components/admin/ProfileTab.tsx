/**
 * Admin Profile tab: edit bio, hero copy, typewriter words, availability badge,
 * Show phone toggle, default accent theme, and circular profile photo upload.
 */
import { useState } from 'react';
import { Save } from 'lucide-react';
import { useToast } from '../../hooks/useToast';
import { ACCENT_THEMES } from '../../lib/theme';
import { safeHref } from '../../lib/portfolioMath';
import type { AccentTheme, ProfileData } from '../../types/portfolio';
import { Button } from '../ui/Button';
import { Card } from '../ui/Card';
import { UploadDropzone } from '../ui/UploadDropzone';

export function ProfileTab({
  profile,
  onSave,
}: {
  profile: ProfileData;
  onSave: (patch: Partial<ProfileData>) => Promise<void>;
}) {
  const { showToast } = useToast();
  const [saving, setSaving] = useState(false);

  const [name, setName] = useState(profile.name);
  const [initials, setInitials] = useState(profile.initials);
  const [title, setTitle] = useState(profile.title);
  const [location, setLocation] = useState(profile.location);
  const [heroIntro, setHeroIntro] = useState(profile.heroIntro);
  const [typewriterText, setTypewriterText] = useState(profile.typewriterWords.join('\n'));
  const [availabilityBadge, setAvailabilityBadge] = useState(profile.availabilityBadge);
  const [showAvailabilityBadge, setShowAvailabilityBadge] = useState(profile.showAvailabilityBadge);
  const [showPhone, setShowPhone] = useState(profile.showPhone);
  const [defaultAccent, setDefaultAccent] = useState<AccentTheme>(profile.defaultAccent);
  const [aboutText, setAboutText] = useState(profile.aboutParagraphs.join('\n\n'));
  const [careerObjective, setCareerObjective] = useState(profile.careerObjective);
  const [educationStartYear, setEducationStartYear] = useState(String(profile.educationStartYear));

  const photoHref = safeHref(profile.photoUrl);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await onSave({
        name: name.trim(),
        initials: initials.trim().slice(0, 4) || 'AF',
        title: title.trim(),
        location: location.trim(),
        heroIntro: heroIntro.trim(),
        typewriterWords: typewriterText
          .split('\n')
          .map((w) => w.trim())
          .filter(Boolean),
        availabilityBadge: availabilityBadge.trim(),
        showAvailabilityBadge,
        showPhone,
        defaultAccent,
        aboutParagraphs: aboutText
          .split(/\n{2,}/)
          .map((p) => p.trim())
          .filter(Boolean),
        careerObjective: careerObjective.trim(),
        educationStartYear: Number(educationStartYear) || 2024,
      });
      showToast('Profile saved', 'success', 'Changes are now live on the public portfolio.');
    } catch {
      showToast('Failed to save profile', 'error', 'Check your connection and owner permissions.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Photo Upload */}
      <Card>
        <h3 className="text-lg font-semibold text-white">Profile Photo</h3>
        <p className="mt-1 text-xs text-slate-400">
          Shown inside the circular gradient ring in the hero section.
        </p>
        <div className="mt-4 flex flex-col gap-6 sm:flex-row sm:items-center">
          <div className="flex h-28 w-28 shrink-0 items-center justify-center overflow-hidden rounded-full border-2 border-[var(--accent)]/50 bg-[#121226]">
            {photoHref ? (
              <img
                src={photoHref}
                alt="Current profile preview"
                referrerPolicy="no-referrer"
                className="h-full w-full object-cover"
              />
            ) : (
              <span className="text-gradient-accent text-3xl font-bold">{initials || 'AF'}</span>
            )}
          </div>
          <div className="flex-1">
            <UploadDropzone
              label="Upload circular profile photo"
              folder="profile"
              accept="image"
              circularPreview
              oldStoragePath={profile.photoPath}
              onUploaded={async (result) => {
                await onSave({ photoUrl: result.url, photoPath: result.path });
                showToast('Profile photo updated', 'success');
              }}
            />
          </div>
        </div>
      </Card>

      {/* Profile Text & Toggles */}
      <Card>
        <form onSubmit={handleSave} className="space-y-5">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div className="sm:col-span-2">
              <label className="block text-xs font-medium text-slate-300">Full Name</label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
                className="mt-1.5 min-h-[44px] w-full rounded-xl border border-white/15 bg-white/[0.04] px-3.5 text-sm text-white focus:border-[var(--accent)] focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-300">Initials</label>
              <input
                type="text"
                value={initials}
                onChange={(e) => setInitials(e.target.value)}
                maxLength={4}
                className="mt-1.5 min-h-[44px] w-full rounded-xl border border-white/15 bg-white/[0.04] px-3.5 text-sm text-white focus:border-[var(--accent)] focus:outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-medium text-slate-300">Professional Title</label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="mt-1.5 min-h-[44px] w-full rounded-xl border border-white/15 bg-white/[0.04] px-3.5 text-sm text-white focus:border-[var(--accent)] focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-300">Location</label>
              <input
                type="text"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                className="mt-1.5 min-h-[44px] w-full rounded-xl border border-white/15 bg-white/[0.04] px-3.5 text-sm text-white focus:border-[var(--accent)] focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-300">Hero Intro</label>
            <textarea
              rows={3}
              value={heroIntro}
              onChange={(e) => setHeroIntro(e.target.value)}
              className="mt-1.5 w-full rounded-xl border border-white/15 bg-white/[0.04] px-3.5 py-2.5 text-sm text-white focus:border-[var(--accent)] focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-medium text-slate-300">
                Typewriter Words (one per line)
              </label>
              <textarea
                rows={4}
                value={typewriterText}
                onChange={(e) => setTypewriterText(e.target.value)}
                className="mt-1.5 w-full rounded-xl border border-white/15 bg-white/[0.04] px-3.5 py-2.5 text-sm text-white focus:border-[var(--accent)] focus:outline-none"
              />
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-slate-300">
                  Availability Badge Text
                </label>
                <input
                  type="text"
                  value={availabilityBadge}
                  onChange={(e) => setAvailabilityBadge(e.target.value)}
                  className="mt-1.5 min-h-[44px] w-full rounded-xl border border-white/15 bg-white/[0.04] px-3.5 text-sm text-white focus:border-[var(--accent)] focus:outline-none"
                />
              </div>

              <div className="flex flex-col gap-2.5">
                <label className="flex cursor-pointer items-center gap-2.5 text-sm text-slate-200">
                  <input
                    type="checkbox"
                    checked={showAvailabilityBadge}
                    onChange={(e) => setShowAvailabilityBadge(e.target.checked)}
                    className="h-4 w-4 rounded accent-[var(--accent)]"
                  />
                  <span>Show availability badge in Hero</span>
                </label>

                <label className="flex cursor-pointer items-center gap-2.5 text-sm text-slate-200">
                  <input
                    type="checkbox"
                    checked={showPhone}
                    onChange={(e) => setShowPhone(e.target.checked)}
                    className="h-4 w-4 rounded accent-[var(--accent)]"
                  />
                  <span>Show phone number publicly in Contact</span>
                </label>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-medium text-slate-300">
                Default Accent Theme
              </label>
              <div className="mt-2 flex flex-wrap gap-2">
                {ACCENT_THEMES.map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => setDefaultAccent(t.id)}
                    className={`inline-flex min-h-[38px] cursor-pointer items-center gap-2 rounded-xl border px-3 text-xs font-medium transition ${
                      defaultAccent === t.id
                        ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-white'
                        : 'border-white/15 bg-white/5 text-slate-300 hover:border-white/30'
                    }`}
                  >
                    <span className="h-3 w-3 rounded-full" style={{ backgroundColor: t.hex }} />
                    <span>{t.label}</span>
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-300">
                Education Start Year (for Years of Study counter)
              </label>
              <input
                type="number"
                min={2010}
                max={2040}
                value={educationStartYear}
                onChange={(e) => setEducationStartYear(e.target.value)}
                className="mt-1.5 min-h-[44px] w-full rounded-xl border border-white/15 bg-white/[0.04] px-3.5 text-sm text-white tabular-nums focus:border-[var(--accent)] focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-300">
              About Text (separate paragraphs with a blank line)
            </label>
            <textarea
              rows={7}
              value={aboutText}
              onChange={(e) => setAboutText(e.target.value)}
              className="mt-1.5 w-full rounded-xl border border-white/15 bg-white/[0.04] px-3.5 py-2.5 text-sm leading-relaxed text-white focus:border-[var(--accent)] focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-300">Career Objective</label>
            <textarea
              rows={3}
              value={careerObjective}
              onChange={(e) => setCareerObjective(e.target.value)}
              className="mt-1.5 w-full rounded-xl border border-white/15 bg-white/[0.04] px-3.5 py-2.5 text-sm text-white focus:border-[var(--accent)] focus:outline-none"
            />
          </div>

          <Button type="submit" variant="primary" disabled={saving}>
            <Save className="h-4 w-4" aria-hidden="true" />
            <span>{saving ? 'Saving...' : 'Save Profile'}</span>
          </Button>
        </form>
      </Card>
    </div>
  );
}
