/**
 * Admin Certifications tab: create, edit, delete, and upload certificate images or PDFs.
 */
import { useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import { useToast } from '../../hooks/useToast';
import type { CertificationItem } from '../../types/portfolio';
import { Button } from '../ui/Button';
import { Card } from '../ui/Card';
import { UploadDropzone } from '../ui/UploadDropzone';

export function CertificationsTab({
  certifications,
  onUpsert,
  onDelete,
}: {
  certifications: CertificationItem[];
  onUpsert: (item: CertificationItem) => Promise<void>;
  onDelete: (id: string) => Promise<void>;
}) {
  const { showToast } = useToast();
  const [editing, setEditing] = useState<CertificationItem | null>(null);

  const startNew = () => {
    setEditing({
      id: `cert-${Date.now()}`,
      title: '',
      issuer: '[EDIT]',
      date: '[EDIT]',
      description: '',
      fileUrl: '',
      filePath: '',
      fileType: '',
      fileName: '',
      order: certifications.length + 1,
    });
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing || !editing.title.trim()) return;
    try {
      await onUpsert({ ...editing, title: editing.title.trim() });
      setEditing(null);
      showToast('Certification saved', 'success');
    } catch {
      showToast('Failed to save certification', 'error');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="text-lg font-semibold text-white">
            Certifications ({certifications.length})
          </h3>
          <p className="text-xs text-slate-400">
            Upload JPG, PNG, WebP images (lightbox) or PDF certificates (new tab).
          </p>
        </div>
        <Button variant="primary" size="sm" onClick={startNew}>
          <Plus className="h-4 w-4" aria-hidden="true" />
          <span>Add Certification</span>
        </Button>
      </div>

      {editing && (
        <Card>
          <form onSubmit={handleSave} className="space-y-4">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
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
                <label className="block text-xs font-medium text-slate-300">Issuing Organization</label>
                <input
                  type="text"
                  required
                  value={editing.issuer}
                  onChange={(e) => setEditing({ ...editing, issuer: e.target.value })}
                  className="mt-1.5 min-h-[42px] w-full rounded-xl border border-white/15 bg-white/[0.04] px-3 text-sm text-white"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-300">Date</label>
                <input
                  type="text"
                  value={editing.date}
                  onChange={(e) => setEditing({ ...editing, date: e.target.value })}
                  className="mt-1.5 min-h-[42px] w-full rounded-xl border border-white/15 bg-white/[0.04] px-3 text-sm text-white"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-300">Description</label>
              <textarea
                rows={2}
                value={editing.description}
                onChange={(e) => setEditing({ ...editing, description: e.target.value })}
                className="mt-1.5 w-full rounded-xl border border-white/15 bg-white/[0.04] px-3 py-2 text-sm text-white"
              />
            </div>

            <UploadDropzone
              label="Upload certificate file (image or PDF)"
              folder="certificates"
              accept="both"
              oldStoragePath={editing.filePath}
              onUploaded={(result) => {
                setEditing((prev) =>
                  prev
                    ? {
                        ...prev,
                        fileUrl: result.url,
                        filePath: result.path,
                        fileType: result.kind,
                        fileName: result.fileName,
                      }
                    : prev,
                );
                showToast('Certificate file uploaded — click Save Certification to publish', 'info');
              }}
            />

            <div className="flex gap-2">
              <Button type="submit" variant="primary" size="sm">Save Certification</Button>
              <Button type="button" variant="ghost" size="sm" onClick={() => setEditing(null)}>Cancel</Button>
            </div>
          </form>
        </Card>
      )}

      <div className="space-y-3">
        {certifications.map((cert) => (
          <Card key={cert.id} className="flex flex-wrap items-center justify-between gap-4">
            <div className="min-w-0 flex-1">
              <h4 className="text-base font-semibold text-white">{cert.title}</h4>
              <p className="mt-1 text-xs text-slate-400">
                {cert.issuer} · {cert.date} · {cert.fileUrl ? cert.fileName || 'File attached' : 'No file uploaded'}
              </p>
            </div>
            <div className="flex items-center gap-2">
              <Button variant="secondary" size="sm" onClick={() => setEditing({ ...cert })}>Edit</Button>
              <Button
                variant="danger"
                size="sm"
                aria-label={`Delete ${cert.title}`}
                onClick={async () => {
                  await onDelete(cert.id);
                  showToast('Certification deleted', 'info');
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
