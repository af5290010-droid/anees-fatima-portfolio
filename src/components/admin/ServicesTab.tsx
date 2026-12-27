/**
 * Admin Services tab: create, edit, delete services, deliverables, prices, and optional images.
 */
import { useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import { useToast } from '../../hooks/useToast';
import type { ServiceItem } from '../../types/portfolio';
import { Button } from '../ui/Button';
import { Card } from '../ui/Card';
import { UploadDropzone } from '../ui/UploadDropzone';

export function ServicesTab({
  services,
  onUpsert,
  onDelete,
}: {
  services: ServiceItem[];
  onUpsert: (service: ServiceItem) => Promise<void>;
  onDelete: (id: string) => Promise<void>;
}) {
  const { showToast } = useToast();
  const [editing, setEditing] = useState<ServiceItem | null>(null);
  const [deliverablesText, setDeliverablesText] = useState('');

  const startNew = () => {
    setEditing({
      id: `service-${Date.now()}`,
      title: '',
      description: '',
      deliverables: [],
      startingPrice: '',
      iconKey: 'globe',
      imageUrl: '',
      imagePath: '',
      order: services.length + 1,
    });
    setDeliverablesText('');
  };

  const startEdit = (s: ServiceItem) => {
    setEditing({ ...s });
    setDeliverablesText(s.deliverables.join('\n'));
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing || !editing.title.trim()) return;
    try {
      await onUpsert({
        ...editing,
        title: editing.title.trim(),
        deliverables: deliverablesText
          .split('\n')
          .map((d) => d.trim())
          .filter(Boolean),
      });
      setEditing(null);
      showToast('Service saved', 'success');
    } catch {
      showToast('Failed to save service', 'error');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="text-lg font-semibold text-white">Services ({services.length})</h3>
          <p className="text-xs text-slate-400">
            Leave starting price blank to hide the price line on the public site.
          </p>
        </div>
        <Button variant="primary" size="sm" onClick={startNew}>
          <Plus className="h-4 w-4" aria-hidden="true" />
          <span>Add Service</span>
        </Button>
      </div>

      {editing && (
        <Card>
          <form onSubmit={handleSave} className="space-y-4">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-medium text-slate-300">Title</label>
                <input
                  type="text"
                  required
                  value={editing.title}
                  onChange={(e) => setEditing({ ...editing, title: e.target.value })}
                  className="mt-1.5 min-h-[42px] w-full rounded-xl border border-white/15 bg-white/[0.04] px-3 text-sm text-white"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-300">
                  Starting Price (optional)
                </label>
                <input
                  type="text"
                  placeholder="e.g. $150 or leave empty"
                  value={editing.startingPrice}
                  onChange={(e) => setEditing({ ...editing, startingPrice: e.target.value })}
                  className="mt-1.5 min-h-[42px] w-full rounded-xl border border-white/15 bg-white/[0.04] px-3 text-sm text-white"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-300">Description</label>
              <textarea
                rows={2}
                required
                value={editing.description}
                onChange={(e) => setEditing({ ...editing, description: e.target.value })}
                className="mt-1.5 w-full rounded-xl border border-white/15 bg-white/[0.04] px-3 py-2 text-sm text-white"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-300">
                Deliverables (one per line)
              </label>
              <textarea
                rows={4}
                value={deliverablesText}
                onChange={(e) => setDeliverablesText(e.target.value)}
                className="mt-1.5 w-full rounded-xl border border-white/15 bg-white/[0.04] px-3 py-2 text-sm text-white"
              />
            </div>

            <UploadDropzone
              label="Optional service banner image"
              folder="services"
              accept="image"
              oldStoragePath={editing.imagePath}
              onUploaded={(result) => {
                setEditing((prev) =>
                  prev ? { ...prev, imageUrl: result.url, imagePath: result.path } : prev,
                );
                showToast('Image uploaded — click Save Service to apply', 'info');
              }}
            />

            <div className="flex gap-2">
              <Button type="submit" variant="primary" size="sm">Save Service</Button>
              <Button type="button" variant="ghost" size="sm" onClick={() => setEditing(null)}>Cancel</Button>
            </div>
          </form>
        </Card>
      )}

      <div className="space-y-3">
        {services.map((s) => (
          <Card key={s.id} className="flex flex-wrap items-center justify-between gap-4">
            <div className="min-w-0 flex-1">
              <h4 className="text-base font-semibold text-white">{s.title}</h4>
              <p className="mt-1 text-xs text-slate-400">
                {s.deliverables.length} deliverables · {s.startingPrice ? `From ${s.startingPrice}` : 'Price hidden'}
              </p>
            </div>
            <div className="flex items-center gap-2">
              <Button variant="secondary" size="sm" onClick={() => startEdit(s)}>Edit</Button>
              <Button
                variant="danger"
                size="sm"
                aria-label={`Delete ${s.title}`}
                onClick={async () => {
                  await onDelete(s.id);
                  showToast('Service deleted', 'info');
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
