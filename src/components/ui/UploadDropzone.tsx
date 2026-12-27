/**
 * Accessible drag-and-drop / click / keyboard file uploader with preview before
 * confirmation, client-side validation, progress bar, and cancel support.
 */
import React, { useEffect, useId, useRef, useState } from 'react';
import { AlertCircle, Check, FileText, Upload, X } from 'lucide-react';
import { formatFileSize, validateUploadFile } from '../../lib/portfolioMath';
import { useUpload, type StorageFolder, type UploadResult } from '../../hooks/useUpload';
import { Button } from './Button';

export interface UploadDropzoneProps {
  label: string;
  folder: StorageFolder;
  accept: 'image' | 'pdf' | 'both';
  oldStoragePath?: string;
  circularPreview?: boolean;
  onUploaded: (result: UploadResult) => void | Promise<void>;
}

export function UploadDropzone({
  label,
  folder,
  accept,
  oldStoragePath,
  circularPreview = false,
  onUploaded,
}: UploadDropzoneProps) {
  const inputId = useId();
  const inputRef = useRef<HTMLInputElement>(null);
  const { uploadFile, progress, uploading, error, cancel, clearError } = useUpload();

  const [dragging, setDragging] = useState(false);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string>('');
  const [localError, setLocalError] = useState<string | null>(null);

  useEffect(() => {
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
    };
  }, [previewUrl]);

  const acceptAttr =
    accept === 'image'
      ? 'image/jpeg,image/png,image/webp'
      : accept === 'pdf'
        ? 'application/pdf'
        : 'image/jpeg,image/png,image/webp,application/pdf';

  const helperText =
    accept === 'image'
      ? 'JPG, PNG, or WebP · Max 5 MB (auto-compressed to WebP)'
      : accept === 'pdf'
        ? 'PDF document · Max 10 MB'
        : 'JPG, PNG, WebP (max 5 MB) or PDF (max 10 MB)';

  const handleSelectFile = (file: File | undefined) => {
    if (!file) return;
    clearError();
    setLocalError(null);
    const check = validateUploadFile(file, accept);
    if (!check.valid) {
      setLocalError(check.error ?? 'Unsupported file.');
      setSelectedFile(null);
      if (previewUrl) URL.revokeObjectURL(previewUrl);
      setPreviewUrl('');
      return;
    }

    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setSelectedFile(file);
    if (check.kind === 'image') {
      setPreviewUrl(URL.createObjectURL(file));
    } else {
      setPreviewUrl('');
    }
  };

  const handleConfirm = async () => {
    if (!selectedFile) return;
    try {
      const result = await uploadFile(selectedFile, folder, accept, oldStoragePath);
      await onUploaded(result);
      setSelectedFile(null);
      if (previewUrl) URL.revokeObjectURL(previewUrl);
      setPreviewUrl('');
    } catch {
      // Error state is already handled by useUpload
    }
  };

  const clearSelection = () => {
    setSelectedFile(null);
    setLocalError(null);
    clearError();
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setPreviewUrl('');
    if (inputRef.current) inputRef.current.value = '';
  };

  const shownError = localError ?? error;

  return (
    <div className="space-y-3">
      <div
        role="button"
        tabIndex={0}
        aria-label={label}
        onClick={() => inputRef.current?.click()}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            inputRef.current?.click();
          }
        }}
        onDragOver={(e) => {
          e.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragging(false);
          handleSelectFile(e.dataTransfer.files[0]);
        }}
        className={`flex min-h-[120px] cursor-pointer flex-col items-center justify-center rounded-xl border border-dashed p-5 text-center transition ${
          dragging
            ? 'border-[var(--accent)] bg-[var(--accent-soft)]'
            : 'border-white/20 bg-white/[0.03] hover:border-[var(--accent)]/60 hover:bg-white/[0.05]'
        }`}
      >
        <input
          ref={inputRef}
          id={inputId}
          type="file"
          accept={acceptAttr}
          className="sr-only"
          onChange={(e) => handleSelectFile(e.target.files?.[0])}
        />
        <Upload className="mb-2 h-6 w-6 text-[var(--accent)]" aria-hidden="true" />
        <p className="text-sm font-medium text-slate-100">{label}</p>
        <p className="mt-1 text-xs text-slate-400">
          Drag and drop or click to choose a file
        </p>
        <p className="mt-1 text-xs text-slate-500">{helperText}</p>
      </div>

      {shownError && (
        <div
          role="alert"
          className="flex items-start gap-2 rounded-lg border border-rose-500/40 bg-rose-500/10 p-3 text-xs text-rose-200"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{shownError}</span>
        </div>
      )}

      {selectedFile && (
        <div className="rounded-xl border border-white/15 bg-white/[0.04] p-4">
          <div className="flex flex-wrap items-center gap-4">
            {previewUrl ? (
              <img
                src={previewUrl}
                alt="Selected upload preview"
                className={`h-20 w-20 shrink-0 border border-white/15 object-cover ${
                  circularPreview ? 'rounded-full' : 'rounded-xl'
                }`}
              />
            ) : (
              <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-xl border border-white/15 bg-white/5 text-[var(--accent)]">
                <FileText className="h-7 w-7" aria-hidden="true" />
              </div>
            )}

            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-medium text-white">{selectedFile.name}</p>
              <p className="mt-0.5 text-xs text-slate-400 tabular-nums">
                {formatFileSize(selectedFile.size)}
              </p>
              {uploading && (
                <div className="mt-2 space-y-1">
                  <div className="h-2 w-full overflow-hidden rounded-full bg-white/10">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-[var(--accent)] to-[var(--accent-secondary)] transition-all duration-150"
                      style={{ width: `${progress}%` }}
                    />
                  </div>
                  <p className="text-xs text-[var(--accent)] tabular-nums">
                    Uploading... {progress}%
                  </p>
                </div>
              )}
            </div>

            <div className="flex items-center gap-2">
              {uploading ? (
                <Button variant="danger" size="sm" onClick={cancel}>
                  <X className="h-4 w-4" aria-hidden="true" />
                  <span>Cancel</span>
                </Button>
              ) : (
                <>
                  <Button variant="primary" size="sm" onClick={() => void handleConfirm()}>
                    <Check className="h-4 w-4" aria-hidden="true" />
                    <span>Upload</span>
                  </Button>
                  <Button variant="ghost" size="sm" onClick={clearSelection}>
                    Remove
                  </Button>
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
