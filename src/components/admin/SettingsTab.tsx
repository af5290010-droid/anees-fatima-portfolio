/**
 * Admin SEO & Settings tab: page title, meta description, canonical URL,
 * default accent theme, and show/hide toggles for each public section.
 */
import { useState } from 'react';
import { Database, Save } from 'lucide-react';
import { useToast } from '../../hooks/useToast';
import { ACCENT_THEMES } from '../../lib/theme';
import type { AccentTheme, SectionVisibility, SiteSettings } from '../../types/portfolio';
import { Button } from '../ui/Button';
import { Card } from '../ui/Card';

const SECTION_LABELS: Array<{ key: keyof SectionVisibility; label: string }> = [
  { key: 'about', label: 'About' },
  { key: 'skills', label: 'Skills' },
  { key: 'projects', label: 'Featured Projects' },
  { key: 'experience', label: 'Achievements & Experience' },
  { key: 'certifications', label: 'Certifications' },
  { key: 'education', label: 'Education' },
  { key: 'resume', label: 'Resume / CV' },
  { key: 'services', label: 'Services' },
  { key: 'contact', label: 'Contact' },
];

export function SettingsTab({
  settings,
  isSeeded,
  onSave,
  onSeedDatabase,
}: {
  settings: SiteSettings;
  isSeeded: boolean;
  onSave: (next: SiteSettings) => Promise<void>;
  onSeedDatabase: () => Promise<void>;
}) {
  const { showToast } = useToast();
  const [pageTitle, setPageTitle] = useState(settings.pageTitle);
  const [metaDescription, setMetaDescription] = useState(settings.metaDescription);
  const [canonicalUrl, setCanonicalUrl] = useState(settings.canonicalUrl);
  const [defaultAccent, setDefaultAccent] = useState<AccentTheme>(settings.defaultAccent);
  const [sections, setSections] = useState<SectionVisibility>(settings.sections);
  const [saving, setSaving] = useState(false);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await onSave({
        pageTitle: pageTitle.trim(),
        metaDescription: metaDescription.trim(),
        canonicalUrl: canonicalUrl.trim(),
        defaultAccent,
        sections,
      });
      showToast('SEO & site settings saved', 'success');
    } catch {
      showToast('Failed to save settings', 'error');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <Card>
        <form onSubmit={handleSave} className="space-y-5">
          <h3 className="text-lg font-semibold text-white">SEO &amp; Section Visibility</h3>

          <div>
            <label className="block text-xs font-medium text-slate-300">Page Title</label>
            <input
              type="text"
              value={pageTitle}
              onChange={(e) => setPageTitle(e.target.value)}
              className="mt-1.5 min-h-[42px] w-full rounded-xl border border-white/15 bg-white/[0.04] px-3 text-sm text-white"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-300">Meta Description</label>
            <textarea
              rows={3}
              value={metaDescription}
              onChange={(e) => setMetaDescription(e.target.value)}
              className="mt-1.5 w-full rounded-xl border border-white/15 bg-white/[0.04] px-3 py-2 text-sm text-white"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-300">Canonical URL</label>
            <input
              type="url"
              value={canonicalUrl}
              onChange={(e) => setCanonicalUrl(e.target.value)}
              className="mt-1.5 min-h-[42px] w-full rounded-xl border border-white/15 bg-white/[0.04] px-3 text-sm text-white"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-300">Default Accent Theme</label>
            <div className="mt-2 flex flex-wrap gap-2">
              {ACCENT_THEMES.map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setDefaultAccent(t.id)}
                  className={`inline-flex min-h-[38px] cursor-pointer items-center gap-2 rounded-xl border px-3 text-xs font-medium transition ${
                    defaultAccent === t.id
                      ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-white'
                      : 'border-white/15 bg-white/5 text-slate-300'
                  }`}
                >
                  <span className="h-3 w-3 rounded-full" style={{ backgroundColor: t.hex }} />
                  <span>{t.label}</span>
                </button>
              ))}
            </div>
          </div>

          <div className="border-t border-white/10 pt-4">
            <h4 className="mb-3 text-sm font-medium text-slate-200">Public Section Visibility</h4>
            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
              {SECTION_LABELS.map(({ key, label }) => (
                <label key={key} className="flex cursor-pointer items-center gap-2.5 text-sm text-slate-200">
                  <input
                    type="checkbox"
                    checked={sections[key]}
                    onChange={(e) => setSections((prev) => ({ ...prev, [key]: e.target.checked }))}
                    className="h-4 w-4 accent-[var(--accent)]"
                  />
                  <span>{label}</span>
                </label>
              ))}
            </div>
          </div>

          <Button type="submit" variant="primary" disabled={saving}>
            <Save className="h-4 w-4" aria-hidden="true" />
            <span>{saving ? 'Saving...' : 'Save Settings'}</span>
          </Button>
        </form>
      </Card>

      <Card>
        <h3 className="text-base font-semibold text-white">Initialize Firestore Content</h3>
        <p className="mt-1 text-xs text-slate-400">
          {isSeeded
            ? 'Firestore already has your live portfolio profile. Clicking below resets all collections back to the initial prompt seed data.'
            : 'Sync the initial seed content into Firestore so all future edits persist across devices.'}
        </p>
        <div className="mt-4">
          <Button
            variant="secondary"
            size="sm"
            onClick={async () => {
              try {
                await onSeedDatabase();
                showToast('Initial portfolio data synced to Firestore', 'success');
              } catch {
                showToast('Failed to seed Firestore', 'error');
              }
            }}
          >
            <Database className="h-4 w-4" aria-hidden="true" />
            <span>{isSeeded ? 'Re-sync Seed Data' : 'Initialize Database with Seed Data'}</span>
          </Button>
        </div>
      </Card>
    </div>
  );
}
