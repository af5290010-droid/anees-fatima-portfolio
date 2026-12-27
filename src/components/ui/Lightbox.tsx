/**
 * Keyboard-accessible image lightbox with Escape key dismissal, backdrop click,
 * and direct download action.
 */
import React, { useEffect } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Download, X } from 'lucide-react';
import { safeHref } from '../../lib/portfolioMath';

export interface LightboxProps {
  open: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  imageUrl: string;
  downloadName?: string;
}

export function Lightbox({
  open,
  onClose,
  title,
  subtitle,
  imageUrl,
  downloadName,
}: LightboxProps) {
  useEffect(() => {
    if (!open) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [open, onClose]);

  const safeUrl = safeHref(imageUrl);

  return (
    <AnimatePresence>
      {open && safeUrl && (
        <div
          className="fixed inset-0 z-[85] flex items-center justify-center p-4 sm:p-8"
          role="dialog"
          aria-modal="true"
          aria-label={`Certificate viewer: ${title}`}
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-black/88 backdrop-blur-md"
          />
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            transition={{ duration: 0.18 }}
            className="relative z-10 flex max-h-[92vh] w-full max-w-5xl flex-col overflow-hidden rounded-2xl border border-white/15 bg-[#0d0d1a] shadow-2xl"
          >
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 px-5 py-3.5">
              <div className="min-w-0">
                <h3 className="truncate text-base font-semibold text-white">{title}</h3>
                {subtitle && <p className="truncate text-xs text-slate-400">{subtitle}</p>}
              </div>
              <div className="flex items-center gap-2">
                <a
                  href={safeUrl}
                  download={downloadName || `${title}.webp`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-white/15 bg-white/5 px-3.5 py-2 text-xs font-medium text-slate-100 transition hover:border-[var(--accent)] hover:bg-white/10"
                >
                  <Download className="h-4 w-4" aria-hidden="true" />
                  <span>Download</span>
                </a>
                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Close lightbox"
                  className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-lg text-slate-300 transition hover:bg-white/10 hover:text-white"
                >
                  <X className="h-5 w-5" aria-hidden="true" />
                </button>
              </div>
            </div>
            <div className="flex flex-1 items-center justify-center overflow-auto bg-[#06060d] p-4">
              <img
                src={safeUrl}
                alt={title}
                referrerPolicy="no-referrer"
                className="max-h-[76vh] w-auto rounded-lg object-contain"
              />
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
