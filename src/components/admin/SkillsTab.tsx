/**
 * Admin Skills tab: manage categories, individual skill items, icons, and optional 0-100 levels.
 */
import { useState } from 'react';
import { Plus, Save, Trash2 } from 'lucide-react';
import { useToast } from '../../hooks/useToast';
import type { SkillCategory, SkillItem } from '../../types/portfolio';
import { Button } from '../ui/Button';
import { Card } from '../ui/Card';

export function SkillsTab({
  skills,
  onUpsert,
  onDelete,
}: {
  skills: SkillCategory[];
  onUpsert: (cat: SkillCategory) => Promise<void>;
  onDelete: (id: string) => Promise<void>;
}) {
  const { showToast } = useToast();
  const [drafts, setDrafts] = useState<SkillCategory[]>(skills);

  const updateItem = (catId: string, itemId: string, patch: Partial<SkillItem>) => {
    setDrafts((prev) =>
      prev.map((cat) =>
        cat.id !== catId
          ? cat
          : {
              ...cat,
              items: cat.items.map((item) => (item.id === itemId ? { ...item, ...patch } : item)),
            },
      ),
    );
  };

  const addItem = (catId: string) => {
    setDrafts((prev) =>
      prev.map((cat) =>
        cat.id !== catId
          ? cat
          : {
              ...cat,
              items: [
                ...cat.items,
                { id: `skill-${Date.now()}`, name: 'New Skill', level: null, iconKey: 'code' },
              ],
            },
      ),
    );
  };

  const removeItem = (catId: string, itemId: string) => {
    setDrafts((prev) =>
      prev.map((cat) =>
        cat.id !== catId
          ? cat
          : { ...cat, items: cat.items.filter((i) => i.id !== itemId) },
      ),
    );
  };

  const addCategory = () => {
    setDrafts((prev) => [
      ...prev,
      {
        id: `cat-${Date.now()}`,
        name: 'New Category',
        description: '',
        order: prev.length + 1,
        items: [],
      },
    ]);
  };

  const saveCategory = async (cat: SkillCategory) => {
    try {
      await onUpsert(cat);
      showToast(`Saved ${cat.name}`, 'success');
    } catch {
      showToast('Failed to save skills', 'error');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="text-lg font-semibold text-white">Skills &amp; Categories</h3>
          <p className="text-xs text-slate-400">
            Leave level blank to hide the progress bar. Set 0–100 to show an animated bar on the public site.
          </p>
        </div>
        <Button variant="primary" size="sm" onClick={addCategory}>
          <Plus className="h-4 w-4" aria-hidden="true" />
          <span>Add Category</span>
        </Button>
      </div>

      <div className="space-y-5">
        {drafts.map((cat) => (
          <Card key={cat.id} className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <input
                type="text"
                value={cat.name}
                onChange={(e) =>
                  setDrafts((prev) =>
                    prev.map((c) => (c.id === cat.id ? { ...c, name: e.target.value } : c)),
                  )
                }
                aria-label="Category name"
                className="min-h-[42px] rounded-xl border border-white/15 bg-white/[0.04] px-3 text-base font-semibold text-white"
              />
              <div className="flex items-center gap-2">
                <Button variant="primary" size="sm" onClick={() => void saveCategory(cat)}>
                  <Save className="h-4 w-4" aria-hidden="true" />
                  <span>Save</span>
                </Button>
                <Button
                  variant="danger"
                  size="sm"
                  aria-label={`Delete category ${cat.name}`}
                  onClick={async () => {
                    await onDelete(cat.id);
                    setDrafts((prev) => prev.filter((c) => c.id !== cat.id));
                    showToast('Category deleted', 'info');
                  }}
                >
                  <Trash2 className="h-4 w-4" aria-hidden="true" />
                </Button>
              </div>
            </div>

            <div className="space-y-2.5">
              {cat.items.map((item) => (
                <div key={item.id} className="grid grid-cols-1 gap-2 sm:grid-cols-12 sm:items-center">
                  <input
                    type="text"
                    value={item.name}
                    onChange={(e) => updateItem(cat.id, item.id, { name: e.target.value })}
                    aria-label="Skill name"
                    className="min-h-[40px] rounded-xl border border-white/15 bg-white/[0.04] px-3 text-sm text-white sm:col-span-7"
                  />
                  <input
                    type="number"
                    min={0}
                    max={100}
                    placeholder="Level (0-100)"
                    value={item.level === null ? '' : String(item.level)}
                    onChange={(e) => {
                      const v = e.target.value.trim();
                      updateItem(cat.id, item.id, {
                        level: v === '' ? null : Math.max(0, Math.min(100, Number(v))),
                      });
                    }}
                    aria-label={`${item.name} proficiency level`}
                    className="min-h-[40px] rounded-xl border border-white/15 bg-white/[0.04] px-3 text-sm text-white tabular-nums sm:col-span-3"
                  />
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => removeItem(cat.id, item.id)}
                    aria-label={`Remove ${item.name}`}
                    className="sm:col-span-2"
                  >
                    <Trash2 className="h-4 w-4 text-rose-300" aria-hidden="true" />
                  </Button>
                </div>
              ))}
            </div>

            <Button variant="secondary" size="sm" onClick={() => addItem(cat.id)}>
              <Plus className="h-4 w-4" aria-hidden="true" />
              <span>Add Skill Item</span>
            </Button>
          </Card>
        ))}
      </div>
    </div>
  );
}
