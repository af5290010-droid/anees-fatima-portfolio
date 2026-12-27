/**
 * Admin Resume tab: upload/replace PDF CV, view file metadata, or remove it.
 */
import { ExternalLink, FileText, Trash2 } from 'lucide-react';
import { useToast } from '../../hooks/useToast';
import { formatFileSize, safeHref } from '../../lib/portfolioMath';
import type { ProfileData } from '../../types/portfolio';
import { Button } from '../ui/Button';
import { Card } from '../ui/Card';
import { UploadDropzone } from '../ui/UploadDropzone';

export function ResumeTab({
  profile,
  onSave,
}: {
  profile: ProfileData;
  onSave: (patch: Partial<ProfileData>) => Promise<void>;
}) {
  const { showToast } = useToast();
  const cvHref = safeHref(profile.cvUrl);

  const handleClear = async () => {
    try {
      await onSave({
        cvUrl: '',
        cvPath: '',
        cvFileName: '',
        cvFileSize: 0,
        cvUpdatedAt: '',
      });
      showToast('CV removed from public site', 'info');
    } catch {
      showToast('Could not remove CV', 'error');
    }
  };

  return (
    <div className="space-y-6">
      <Card>
        <h3 className="text-lg font-semibold text-white">Public CV / Resume PDF</h3>
        <p className="mt-1 text-xs text-slate-400">
          Upload a clean public PDF resume with private personal details removed.
        </p>

        {cvHref ? (
          <div className="mt-5 flex flex-wrap items-center justify-between gap-4 rounded-xl border border-white/15 bg-white/[0.04] p-4">
            <div className="flex min-w-0 items-center gap-3.5">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[var(--accent-soft)] text-[var(--accent)]">
                <FileText className="h-6 w-6" aria-hidden="true" />
              </div>
              <div className="min-w-0">
                <p className="truncate text-sm font-semibold text-white">
                  {profile.cvFileName || 'CV.pdf'}
                </p>
                <p className="mt-0.5 text-xs text-slate-400 tabular-nums">
                  {formatFileSize(profile.cvFileSize)}
                  {profile.cvUpdatedAt &&
                    ` · Updated ${new Date(profile.cvUpdatedAt).toLocaleDateString()}`}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <a href={cvHref} target="_blank" rel="noopener noreferrer">
                <Button variant="secondary" size="sm">
                  <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Open PDF</span>
                </Button>
              </a>
              <Button variant="danger" size="sm" onClick={() => void handleClear()}>
                <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Remove</span>
              </Button>
            </div>
          </div>
        ) : (
          <p className="mt-4 rounded-xl border border-amber-500/30 bg-amber-500/10 p-3 text-xs text-amber-200">
            No CV uploaded yet. Download CV buttons on the public site are currently disabled.
          </p>
        )}

        <div className="mt-5">
          <UploadDropzone
            label={cvHref ? 'Replace CV PDF' : 'Upload CV PDF'}
            folder="cv"
            accept="pdf"
            oldStoragePath={profile.cvPath}
            onUploaded={async (result) => {
              await onSave({
                cvUrl: result.url,
                cvPath: result.path,
                cvFileName: result.fileName,
                cvFileSize: result.fileSize,
                cvUpdatedAt: new Date().toISOString(),
              });
              showToast('CV uploaded and published', 'success');
            }}
          />
        </div>
      </Card>
    </div>
  );
}
