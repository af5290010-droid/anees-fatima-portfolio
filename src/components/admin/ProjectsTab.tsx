/**
 * Admin Projects tab: create, edit, delete, reorder, toggle featured, and upload screenshots.
 */
import { useState } from 'react';
import { ArrowDown, ArrowUp, Plus, Star, Trash2 } from 'lucide-react';
import { useToast } from '../../hooks/useToast';
import { safeHref, slugifyId } from '../../lib/portfolioMath';
import type { ProjectItem } from '../../types/portfolio';
import { Badge } from '../ui/Badge';
import { Button } from '../ui/Button';
import { Card } from '../ui/Card';
import { UploadDropzone } from '../ui/UploadDropzone';

export function ProjectsTab({
  projects,
  onUpsert,
  onDelete,
}: {
  projects: ProjectItem[];
  onUpsert: (project: ProjectItem) => Promise<void>;
  onDelete: (id: string) => Promise<void>;
}) {
  const { showToast } = useToast();
  const [editing, setEditing] = useState<ProjectItem | null>(null);
  const [techText, setTechText] = useState('');

  const startNew = () => {
    setEditing({
      id: `project-${Date.now()}`,
      title: '',
      context: '',
      description: '',
      technologies: [],
      liveUrl: '',
      githubUrl: '',
      presentationUrl: '',
      imageUrl: '',
      imagePath: '',
      featured: false,
      order: projects.length + 1,
    });
    setTechText('');
  };

  const startEdit = (p: ProjectItem) => {
    setEditing({ ...p });
    setTechText(p.technologies.join(', '));
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing || !editing.title.trim()) return;
    const id = editing.id || slugifyId(editing.title, 'project');
    const payload: ProjectItem = {
      ...editing,
      id,
      title: editing.title.trim(),
      context: editing.context.trim(),
      description: editing.description.trim(),
      technologies: techText
        .split(',')
        .map((t) => t.trim())
        .filter(Boolean),
    };
    try {
      await onUpsert(payload);
      setEditing(null);
      showToast('Project saved', 'success');
    } catch {
      showToast('Failed to save project', 'error');
    }
  };

  const moveOrder = async (index: number, dir: -1 | 1) => {
    const target = index + dir;
    if (target < 0 || target >= projects.length) return;
    const a = projects[index];
    const b = projects[target];
    try {
      await onUpsert({ ...a, order: b.order });
      await onUpsert({ ...b, order: a.order });
      showToast('Project order updated', 'success');
    } catch {
      showToast('Failed to reorder projects', 'error');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="text-lg font-semibold text-white">Projects ({projects.length})</h3>
          <p className="text-xs text-slate-400">
            Add screenshots, links, and tags. New projects appear automatically on the site.
          </p>
        </div>
        <Button variant="primary" size="sm" onClick={startNew}>
          <Plus className="h-4 w-4" aria-hidden="true" />
          <span>Add Project</span>
        </Button>
      </div>

      {editing && (
        <Card>
          <form onSubmit={handleSave} className="space-y-4">
            <h4 className="text-base font-semibold text-white">
              {projects.some((p) => p.id === editing.id) ? 'Edit Project' : 'New Project'}
            </h4>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-medium text-slate-300">Title</label>
                <input
                  type="text"
                  required
                  value={editing.title}
                  onChange={(e) => setEditing({ ...editing, title: e.target.value })}
                  className="mt-1.5 min-h-[42px] w-full rounded-xl border border-white/15 bg-white/[0.04] px-3 text-sm text-white focus:border-[var(--accent)] focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-300">Context / Venue</label>
                <input
                  type="text"
                  value={editing.context}
                  onChange={(e) => setEditing({ ...editing, context: e.target.value })}
                  className="mt-1.5 min-h-[42px] w-full rounded-xl border border-white/15 bg-white/[0.04] px-3 text-sm text-white focus:border-[var(--accent)] focus:outline-none"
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
                className="mt-1.5 w-full rounded-xl border border-white/15 bg-white/[0.04] px-3 py-2 text-sm text-white focus:border-[var(--accent)] focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-300">
                Technologies (comma-separated)
              </label>
              <input
                type="text"
                placeholder="Python, CSS, PHP, SQL, Power BI"
                value={techText}
                onChange={(e) => setTechText(e.target.value)}
                className="mt-1.5 min-h-[42px] w-full rounded-xl border border-white/15 bg-white/[0.04] px-3 text-sm text-white focus:border-[var(--accent)] focus:outline-none"
              />
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <div>
                <label className="block text-xs font-medium text-slate-300">Live URL</label>
                <input
                  type="url"
                  placeholder="https://..."
                  value={editing.liveUrl}
                  onChange={(e) => setEditing({ ...editing, liveUrl: e.target.value })}
                  className="mt-1.5 min-h-[42px] w-full rounded-xl border border-white/15 bg-white/[0.04] px-3 text-sm text-white focus:border-[var(--accent)] focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-300">GitHub URL</label>
                <input
                  type="url"
                  placeholder="https://github.com/..."
                  value={editing.githubUrl}
                  onChange={(e) => setEditing({ ...editing, githubUrl: e.target.value })}
                  className="mt-1.5 min-h-[42px] w-full rounded-xl border border-white/15 bg-white/[0.04] px-3 text-sm text-white focus:border-[var(--accent)] focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-300">Presentation URL</label>
                <input
                  type="url"
                  placeholder="https://..."
                  value={editing.presentationUrl}
                  onChange={(e) => setEditing({ ...editing, presentationUrl: e.target.value })}
                  className="mt-1.5 min-h-[42px] w-full rounded-xl border border-white/15 bg-white/[0.04] px-3 text-sm text-white focus:border-[var(--accent)] focus:outline-none"
                />
              </div>
            </div>

            <label className="flex cursor-pointer items-center gap-2 text-sm text-slate-200">
              <input
                type="checkbox"
                checked={editing.featured}
                onChange={(e) => setEditing({ ...editing, featured: e.target.checked })}
                className="h-4 w-4 accent-[var(--accent)]"
              />
              <span>Mark as Featured project</span>
            </label>

            <UploadDropzone
              label="Upload project screenshot"
              folder="projects"
              accept="image"
              oldStoragePath={editing.imagePath}
              onUploaded={(result) => {
                setEditing((prev) =>
                  prev ? { ...prev, imageUrl: result.url, imagePath: result.path } : prev,
                );
                showToast('Screenshot uploaded — remember to click Save Project', 'info');
              }}
            />

            {safeHref(editing.imageUrl) && (
              <img
                src={safeHref(editing.imageUrl)}
                alt="Project screenshot preview"
                className="h-28 w-44 rounded-xl border border-white/15 object-cover"
              />
            )}

            <div className="flex items-center gap-2 pt-2">
              <Button type="submit" variant="primary" size="sm">Save Project</Button>
              <Button type="button" variant="ghost" size="sm" onClick={() => setEditing(null)}>
                Cancel
              </Button>
            </div>
          </form>
        </Card>
      )}

      <div className="space-y-3">
        {projects.map((p, idx) => (
          <Card key={p.id} className="flex flex-wrap items-center justify-between gap-4">
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <h4 className="truncate text-base font-semibold text-white">{p.title}</h4>
                {p.featured && <Badge tone="accent">Featured</Badge>}
              </div>
              <p className="mt-1 truncate text-xs text-slate-400">{p.context}</p>
            </div>

            <div className="flex items-center gap-1.5">
              <Button
                variant="ghost"
                size="sm"
                aria-label={`Move ${p.title} up`}
                onClick={() => void moveOrder(idx, -1)}
                disabled={idx === 0}
              >
                <ArrowUp className="h-4 w-4" aria-hidden="true" />
              </Button>
              <Button
                variant="ghost"
                size="sm"
                aria-label={`Move ${p.title} down`}
                onClick={() => void moveOrder(idx, 1)}
                disabled={idx === projects.length - 1}
              >
                <ArrowDown className="h-4 w-4" aria-hidden="true" />
              </Button>
              <Button
                variant="ghost"
                size="sm"
                aria-label={`Toggle featured for ${p.title}`}
                onClick={() => void onUpsert({ ...p, featured: !p.featured })}
              >
                <Star className={`h-4 w-4 ${p.featured ? 'fill-[var(--accent)] text-[var(--accent)]' : ''}`} aria-hidden="true" />
              </Button>
              <Button variant="secondary" size="sm" onClick={() => startEdit(p)}>Edit</Button>
              <Button
                variant="danger"
                size="sm"
                aria-label={`Delete ${p.title}`}
                onClick={async () => {
                  await onDelete(p.id);
                  showToast('Project deleted', 'info');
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
