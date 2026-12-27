/**
 * Admin Experience tab: create, edit, and delete achievement/timeline entries.
 */
import { useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import { useToast } from '../../hooks/useToast';
import type { AchievementItem, AchievementType } from '../../types/portfolio';
import { Button } from '../ui/Button';
import { Card } from '../ui/Card';

const TYPES: AchievementType[] = ['Hackathon', 'Competition', 'Workshop', 'Award', 'Experience'];

export function ExperienceTab({
  achievements,
  onUpsert,
  onDelete,
}: {
  achievements: AchievementItem[];
  onUpsert: (item: AchievementItem) => Promise<void>;
  onDelete: (id: string) => Promise<void>;
}) {
  const { showToast } = useToast();
  const [editing, setEditing] = useState<AchievementItem | null>(null);

  const startNew = () => {
    setEditing({
      id: `ach-${Date.now()}`,
      type: 'Workshop',
      title: '',
      organization: '',
      date: '[EDIT]',
      description: '',
      badgeText: '',
      linkedProjectId: '',
      order: achievements.length + 1,
    });
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing || !editing.title.trim()) return;
    try {
      await onUpsert({ ...editing, title: editing.title.trim() });
      setEditing(null);
      showToast('Timeline entry saved', 'success');
    } catch {
      showToast('Failed to save timeline entry', 'error');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="text-lg font-semibold text-white">
            Achievements &amp; Experience ({achievements.length})
          </h3>
          <p className="text-xs text-slate-400">
            Entries of type Hackathon or Competition count toward the About stat counter.
          </p>
        </div>
        <Button variant="primary" size="sm" onClick={startNew}>
          <Plus className="h-4 w-4" aria-hidden="true" />
          <span>Add Entry</span>
        </Button>
      </div>

      {editing && (
        <Card>
          <form onSubmit={handleSave} className="space-y-4">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <div>
                <label className="block text-xs font-medium text-slate-300">Type</label>
                <select
                  value={editing.type}
                  onChange={(e) => setEditing({ ...editing, type: e.target.value as AchievementType })}
                  className="mt-1.5 min-h-[42px] w-full rounded-xl border border-white/15 bg-[#121226] px-3 text-sm text-white"
                >
                  {TYPES.map((t) => <option key={t} value={t}>{t}</option>)}
                </select>
              </div>
              <div className="sm:col-span-2">
                <label className="block text-xs font-medium text-slate-300">Title</label>
                <input
                  type="text"
                  required
                  value={editing.title}
                  onChange={(e) => setEditing({ ...editing, title: e.target.value })}
                  className="mt-1.5 min-h-[42px] w-full rounded-xl border border-white/15 bg-white/[0.04] px-3 text-sm text-white"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <div>
                <label className="block text-xs font-medium text-slate-300">Date</label>
                <input
                  type="text"
                  value={editing.date}
                  onChange={(e) => setEditing({ ...editing, date: e.target.value })}
                  className="mt-1.5 min-h-[42px] w-full rounded-xl border border-white/15 bg-white/[0.04] px-3 text-sm text-white"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-300">Badge Text (optional)</label>
                <input
                  type="text"
                  placeholder="e.g. Runner-Up"
                  value={editing.badgeText}
                  onChange={(e) => setEditing({ ...editing, badgeText: e.target.value })}
                  className="mt-1.5 min-h-[42px] w-full rounded-xl border border-white/15 bg-white/[0.04] px-3 text-sm text-white"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-300">Linked Project ID</label>
                <input
                  type="text"
                  placeholder="ai-commander"
                  value={editing.linkedProjectId}
                  onChange={(e) => setEditing({ ...editing, linkedProjectId: e.target.value })}
                  className="mt-1.5 min-h-[42px] w-full rounded-xl border border-white/15 bg-white/[0.04] px-3 text-sm text-white"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-300">Description</label>
              <textarea
                rows={3}
                required
                value={editing.description}
                onChange={(e) => setEditing({ ...editing, description: e.target.value })}
                className="mt-1.5 w-full rounded-xl border border-white/15 bg-white/[0.04] px-3 py-2 text-sm text-white"
              />
            </div>

            <div className="flex gap-2">
              <Button type="submit" variant="primary" size="sm">Save Entry</Button>
              <Button type="button" variant="ghost" size="sm" onClick={() => setEditing(null)}>Cancel</Button>
            </div>
          </form>
        </Card>
      )}

      <div className="space-y-3">
        {achievements.map((item) => (
          <Card key={item.id} className="flex flex-wrap items-center justify-between gap-4">
            <div className="min-w-0 flex-1">
              <p className="text-xs text-[var(--accent)]">{item.type} · {item.date}</p>
              <h4 className="mt-0.5 text-base font-semibold text-white">{item.title}</h4>
              <p className="mt-1 text-xs text-slate-400">{item.description}</p>
            </div>
            <div className="flex items-center gap-2">
              <Button variant="secondary" size="sm" onClick={() => setEditing({ ...item })}>Edit</Button>
              <Button
                variant="danger"
                size="sm"
                aria-label={`Delete ${item.title}`}
                onClick={async () => {
                  await onDelete(item.id);
                  showToast('Entry deleted', 'info');
                }}
              >
                <Trash2 className="h-4 w-4" aria-hidden="true" />
              </Button>
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}
