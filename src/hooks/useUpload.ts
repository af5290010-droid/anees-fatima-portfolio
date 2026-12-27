/**
 * Reusable Firebase Storage upload hook with validation, browser WebP compression,
 * progress tracking, cancel support, unique filenames, and old-file cleanup.
 */
import { useCallback, useRef, useState } from 'react';
import {
  deleteObject,
  getDownloadURL,
  ref,
  uploadBytesResumable,
  type UploadTask,
} from 'firebase/storage';
import { storage } from '../lib/firebase';
import { compressImageToWebP } from '../lib/imageCompress';
import { generateUniqueFilename, validateUploadFile } from '../lib/portfolioMath';

export type StorageFolder = 'profile' | 'cv' | 'projects' | 'certificates' | 'services';

export interface UploadResult {
  url: string;
  path: string;
  fileName: string;
  fileSize: number;
  kind: 'image' | 'pdf';
}

export function useUpload() {
  const [progress, setProgress] = useState(0);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const taskRef = useRef<UploadTask | null>(null);

  const cancel = useCallback(() => {
    if (taskRef.current) {
      taskRef.current.cancel();
      taskRef.current = null;
    }
    setUploading(false);
    setProgress(0);
    setError('Upload cancelled.');
  }, []);

  const clearError = useCallback(() => setError(null), []);

  const uploadFile = useCallback(
    async (
      rawFile: File,
      folder: StorageFolder,
      accept: 'image' | 'pdf' | 'both',
      oldStoragePath?: string,
    ): Promise<UploadResult> => {
      setError(null);
      setProgress(0);

      const check = validateUploadFile(rawFile, accept);
      if (!check.valid || !check.kind) {
        const msg = check.error ?? 'Invalid file selected.';
        setError(msg);
        throw new Error(msg);
      }

      setUploading(true);
      let fileToUpload = rawFile;
      try {
        if (check.kind === 'image') {
          fileToUpload = await compressImageToWebP(rawFile, 1600, 0.86);
        }
      } catch (compressErr) {
        console.warn('WebP compression skipped:', compressErr);
      }

      const uniqueName = generateUniqueFilename(
        fileToUpload.name,
        check.kind === 'image' ? 'webp' : 'pdf',
      );
      const storagePath = `${folder}/${uniqueName}`;
      const storageRef = ref(storage, storagePath);

      return new Promise<UploadResult>((resolve, reject) => {
        const task = uploadBytesResumable(storageRef, fileToUpload, {
          contentType: fileToUpload.type || (check.kind === 'pdf' ? 'application/pdf' : 'image/webp'),
        });
        taskRef.current = task;

        task.on(
          'state_changed',
          (snapshot) => {
            const pct = snapshot.totalBytes
              ? Math.round((snapshot.bytesTransferred / snapshot.totalBytes) * 100)
              : 0;
            setProgress(pct);
          },
          (uploadErr) => {
            taskRef.current = null;
            setUploading(false);
            const message =
              uploadErr.code === 'storage/canceled'
                ? 'Upload cancelled.'
                : uploadErr.code === 'storage/unauthorized'
                  ? 'Upload blocked: please sign in as the portfolio owner.'
                  : uploadErr.message || 'Upload failed. Please try again.';
            setError(message);
            reject(new Error(message));
          },
          async () => {
            try {
              const url = await getDownloadURL(task.snapshot.ref);
              taskRef.current = null;
              setUploading(false);
              setProgress(100);

              if (oldStoragePath && oldStoragePath !== storagePath) {
                try {
                  await deleteObject(ref(storage, oldStoragePath));
                } catch {
                  // Old file may already be removed; do not fail replacement.
                }
              }

              resolve({
                url,
                path: storagePath,
                fileName: rawFile.name,
                fileSize: fileToUpload.size,
                kind: check.kind!,
              });
            } catch (urlErr) {
              taskRef.current = null;
              setUploading(false);
              const msg = urlErr instanceof Error ? urlErr.message : 'Failed to retrieve file URL.';
              setError(msg);
              reject(new Error(msg));
            }
          },
        );
      });
    },
    [],
  );

  return { uploadFile, progress, uploading, error, cancel, clearError };
}
