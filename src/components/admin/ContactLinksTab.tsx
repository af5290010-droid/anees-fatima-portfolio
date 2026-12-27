/**
 * Admin Contact Links tab: manage email, phone, Show phone toggle, LinkedIn, GitHub, and extra links.
 */
import { useState } from 'react';
import { Plus, Save, Trash2 } from 'lucide-react';
import { useToast } from '../../hooks/useToast';
import type { ProfileData, SocialLink } from '../../types/portfolio';
import { Button } from '../ui/Button';
import { Card } from '../ui/Card';

export function ContactLinksTab({
  profile,
  onSave,
}: {
  profile: ProfileData;
  onSave: (patch: Partial<ProfileData>) => Promise<void>;
}) {
  const { showToast } = useToast();
  const [email, setEmail] = useState(profile.email);
  const [phone, setPhone] = useState(profile.phone);
  const [showPhone, setShowPhone] = useState(profile.showPhone);
  const [linkedin, setLinkedin] = useState(profile.linkedin);
  const [github, setGithub] = useState(profile.github);
  const [socialLinks, setSocialLinks] = useState<SocialLink[]>(profile.socialLinks ?? []);

  const addLink = () => {
    setSocialLinks((prev) => [
      ...prev,
      { id: `social-${Date.now()}`, label: 'Kaggle', url: 'https://', platform: 'other' },
    ]);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await onSave({
        email: email.trim(),
        phone: phone.trim(),
        showPhone,
        linkedin: linkedin.trim(),
        github: github.trim(),
        socialLinks: socialLinks.filter((l) => l.label.trim() && l.url.trim()),
      });
      showToast('Contact links saved', 'success');
    } catch {
      showToast('Failed to save contact links', 'error');
    }
  };

  return (
    <Card>
      <form onSubmit={handleSave} className="space-y-5">
        <h3 className="text-lg font-semibold text-white">Contact &amp; Social Links</h3>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className="block text-xs font-medium text-slate-300">Email</label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="mt-1.5 min-h-[42px] w-full rounded-xl border border-white/15 bg-white/[0.04] px-3 text-sm text-white"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-300">Phone</label>
            <input
              type="text"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className="mt-1.5 min-h-[42px] w-full rounded-xl border border-white/15 bg-white/[0.04] px-3 text-sm text-white"
            />
            <label className="mt-2 flex cursor-pointer items-center gap-2 text-xs text-slate-300">
              <input
                type="checkbox"
                checked={showPhone}
                onChange={(e) => setShowPhone(e.target.checked)}
                className="h-4 w-4 accent-[var(--accent)]"
              />
              <span>Show phone publicly</span>
            </label>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className="block text-xs font-medium text-slate-300">LinkedIn URL</label>
            <input
              type="text"
              placeholder="https://linkedin.com/in/..."
              value={linkedin}
              onChange={(e) => setLinkedin(e.target.value)}
              className="mt-1.5 min-h-[42px] w-full rounded-xl border border-white/15 bg-white/[0.04] px-3 text-sm text-white"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-300">GitHub URL</label>
            <input
              type="text"
              placeholder="https://github.com/..."
              value={github}
              onChange={(e) => setGithub(e.target.value)}
              className="mt-1.5 min-h-[42px] w-full rounded-xl border border-white/15 bg-white/[0.04] px-3 text-sm text-white"
            />
          </div>
        </div>

        <div className="space-y-3 border-t border-white/10 pt-4">
          <div className="flex items-center justify-between">
            <h4 className="text-sm font-medium text-slate-200">Other Social Links</h4>
            <Button type="button" variant="secondary" size="sm" onClick={addLink}>
              <Plus className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Add Link</span>
            </Button>
          </div>
          {socialLinks.map((link) => (
            <div key={link.id} className="grid grid-cols-1 gap-2 sm:grid-cols-12">
              <input
                type="text"
                value={link.label}
                placeholder="Label"
                onChange={(e) =>
                  setSocialLinks((prev) =>
                    prev.map((l) => (l.id === link.id ? { ...l, label: e.target.value } : l)),
                  )
                }
                className="min-h-[40px] rounded-xl border border-white/15 bg-white/[0.04] px-3 text-sm text-white sm:col-span-4"
              />
              <input
                type="url"
                value={link.url}
                placeholder="https://..."
                onChange={(e) =>
                  setSocialLinks((prev) =>
                    prev.map((l) => (l.id === link.id ? { ...l, url: e.target.value } : l)),
                  )
                }
                className="min-h-[40px] rounded-xl border border-white/15 bg-white/[0.04] px-3 text-sm text-white sm:col-span-7"
              />
              <Button
                type="button"
                variant="danger"
                size="sm"
                aria-label={`Remove ${link.label}`}
                onClick={() => setSocialLinks((prev) => prev.filter((l) => l.id !== link.id))}
                className="sm:col-span-1"
              >
                <Trash2 className="h-4 w-4" aria-hidden="true" />
              </Button>
            </div>
          ))}
        </div>

        <Button type="submit" variant="primary">
          <Save className="h-4 w-4" aria-hidden="true" />
          <span>Save Contact Links</span>
        </Button>
      </form>
    </Card>
  );
}
