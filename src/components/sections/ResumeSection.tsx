/**
 * Resume / CV section (#resume) featuring real PDF preview when uploaded,
 * file metadata (name, size, last updated date), full preview modal, and
 * disabled Download CV state with clear explanation until uploaded.
 */
import { useState } from 'react';
import { motion } from 'framer-motion';
import { Download, ExternalLink, FileText, Maximize2 } from 'lucide-react';
import { useReducedMotion } from '../../hooks/useReducedMotion';
import { formatFileSize, safeHref } from '../../lib/portfolioMath';
import type { ProfileData } from '../../types/portfolio';
import { Button } from '../ui/Button';
import { Card } from '../ui/Card';
import { Modal } from '../ui/Modal';

export function ResumeSection({ profile }: { profile: ProfileData }) {
  const prefersReduced = useReducedMotion();
  const [previewOpen, setPreviewOpen] = useState(false);

  const cvHref = safeHref(profile.cvUrl);
  const updatedLabel = profile.cvUpdatedAt
    ? new Date(profile.cvUpdatedAt).toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
      })
    : '';

  return (
    <section id="resume" aria-labelledby="resume-heading" className="relative py-20 sm:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={prefersReduced ? false : { opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.45 }}
          className="mb-12 max-w-2xl"
        >
          <p className="text-xs font-medium tracking-wider text-[var(--accent)]">Resume / CV</p>
          <h2
            id="resume-heading"
            className="mt-2 text-[clamp(1.85rem,3.4vw,2.75rem)] leading-tight font-bold text-white"
          >
            Curriculum <span className="text-gradient-accent">vitae</span>
          </h2>
        </motion.div>

        <Card padding="lg">
          <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12">
            {/* Inline PDF preview pane */}
            <div className="lg:col-span-5">
              {cvHref ? (
                <button
                  type="button"
                  onClick={() => setPreviewOpen(true)}
                  aria-label="Open full CV preview"
                  className="group relative block aspect-[3/4] w-full cursor-pointer overflow-hidden rounded-xl border border-white/15 bg-[#090913] text-left transition hover:border-[var(--accent)]"
                >
                  <iframe
                    src={`${cvHref}#page=1&toolbar=0&navpanes=0`}
                    title="CV first page preview"
                    className="pointer-events-none h-full w-full"
                  />
                  <div className="absolute inset-0 flex items-end justify-center bg-gradient-to-t from-black/80 via-transparent to-transparent p-4 opacity-90 transition group-hover:opacity-100">
                    <span className="inline-flex items-center gap-1.5 rounded-lg border border-white/20 bg-black/70 px-3 py-1.5 text-xs font-medium text-white">
                      <Maximize2 className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Click for full preview</span>
                    </span>
                  </div>
                </button>
              ) : (
                <div className="flex aspect-[4/3] w-full flex-col items-center justify-center rounded-xl border border-dashed border-white/20 bg-white/[0.02] p-8 text-center">
                  <FileText className="h-12 w-12 text-[var(--accent)]/75" aria-hidden="true" />
                  <p className="mt-3 text-sm font-semibold text-white">No public CV uploaded yet</p>
                  <p className="mt-1.5 max-w-xs text-xs leading-relaxed text-slate-400">
                    Upload a clean, redacted PDF resume in the Admin panel to enable live inline
                    preview and downloads.
                  </p>
                </div>
              )}
            </div>

            {/* Metadata & actions */}
            <div className="lg:col-span-7">
              <h3 className="text-2xl font-bold text-white">
                {cvHref ? profile.cvFileName || 'Resume.pdf' : 'Clean CV Ready to Upload'}
              </h3>
              <p className="mt-3 text-[15px] leading-[1.7] text-slate-300">
                {cvHref
                  ? 'Preview the latest PDF version directly in your browser or download a copy for offline review.'
                  : 'For privacy, the Download CV button stays disabled until the owner uploads a clean public PDF resume through the Admin dashboard.'}
              </p>

              {cvHref && (
                <dl className="mt-6 grid grid-cols-1 gap-4 border-y border-white/10 py-5 sm:grid-cols-3">
                  <div>
                    <dt className="text-xs text-slate-400">File Name</dt>
                    <dd className="mt-1 truncate text-sm font-medium text-white">
                      {profile.cvFileName || 'CV.pdf'}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-xs text-slate-400">File Size</dt>
                    <dd className="mt-1 text-sm font-medium text-white tabular-nums">
                      {formatFileSize(profile.cvFileSize)}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-xs text-slate-400">Last Updated</dt>
                    <dd className="mt-1 text-sm font-medium text-white tabular-nums">
                      {updatedLabel || 'Recently updated'}
                    </dd>
                  </div>
                </dl>
              )}

              <div className="mt-7 flex flex-wrap items-center gap-3">
                {cvHref ? (
                  <>
                    <a
                      href={cvHref}
                      download={profile.cvFileName || 'Anees-Fatima-CV.pdf'}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      <Button variant="primary">
                        <Download className="h-4 w-4" aria-hidden="true" />
                        <span>Download CV</span>
                      </Button>
                    </a>
                    <Button variant="secondary" onClick={() => setPreviewOpen(true)}>
                      <Maximize2 className="h-4 w-4" aria-hidden="true" />
                      <span>Full Preview</span>
                    </Button>
                    <a href={cvHref} target="_blank" rel="noopener noreferrer">
                      <Button variant="ghost">
                        <ExternalLink className="h-4 w-4" aria-hidden="true" />
                        <span>Open in New Tab</span>
                      </Button>
                    </a>
                  </>
                ) : (
                  <Button variant="primary" disabled title="Upload a clean CV PDF in Admin first.">
                    <Download className="h-4 w-4" aria-hidden="true" />
                    <span>Download CV (Unavailable)</span>
                  </Button>
                )}
              </div>
            </div>
          </div>
        </Card>
      </div>

      <Modal
        open={previewOpen && Boolean(cvHref)}
        onClose={() => setPreviewOpen(false)}
        title={profile.cvFileName || 'Curriculum Vitae'}
        maxWidthClass="max-w-5xl"
      >
        <div className="h-[72vh] w-full overflow-hidden rounded-xl border border-white/10 bg-[#080812]">
          <iframe
            src={cvHref}
            title="Full CV PDF preview"
            className="h-full w-full"
          />
        </div>
      </Modal>
    </section>
  );
}
