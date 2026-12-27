/**
 * Certifications section (#certifications) displaying certificate cards with
 * thumbnails, image Lightbox / PDF new-tab viewer, Download action, and graceful
 * "Certificate coming soon" state when no file is uploaded.
 */
import { useState } from 'react';
import { motion } from 'framer-motion';
import { Award, Download, Eye, FileText } from 'lucide-react';
import { useReducedMotion } from '../../hooks/useReducedMotion';
import { safeHref } from '../../lib/portfolioMath';
import type { CertificationItem } from '../../types/portfolio';
import { Card } from '../ui/Card';
import { Lightbox } from '../ui/Lightbox';

export function CertificationsSection({ certifications }: { certifications: CertificationItem[] }) {
  const prefersReduced = useReducedMotion();
  const [activeCert, setActiveCert] = useState<CertificationItem | null>(null);

  return (
    <section
      id="certifications"
      aria-labelledby="certifications-heading"
      className="relative py-20 sm:py-24"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={prefersReduced ? false : { opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.45 }}
          className="mb-12 max-w-2xl"
        >
          <p className="text-xs font-medium tracking-wider text-[var(--accent)]">Certifications</p>
          <h2
            id="certifications-heading"
            className="mt-2 text-[clamp(1.85rem,3.4vw,2.75rem)] leading-tight font-bold text-white"
          >
            Verified courses &amp; <span className="text-gradient-accent">training</span>
          </h2>
        </motion.div>

        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {certifications.map((cert, idx) => {
            const fileHref = safeHref(cert.fileUrl);
            const isPdf = cert.fileType === 'pdf' || fileHref.toLowerCase().includes('.pdf');

            return (
              <motion.div
                key={cert.id}
                initial={prefersReduced ? false : { opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.15 }}
                transition={{ duration: 0.4, delay: idx * 0.05 }}
              >
                <Card padding="none" className="flex h-full flex-col overflow-hidden">
                  {/* Thumbnail */}
                  <div className="relative flex aspect-[4/3] w-full items-center justify-center overflow-hidden border-b border-white/10 bg-[#0d1022]">
                    {fileHref && !isPdf ? (
                      <img
                        src={fileHref}
                        alt={`${cert.title} certificate thumbnail`}
                        loading="lazy"
                        referrerPolicy="no-referrer"
                        className="h-full w-full object-cover transition-transform duration-300 hover:scale-105"
                      />
                    ) : fileHref && isPdf ? (
                      <div className="flex flex-col items-center justify-center p-4 text-center">
                        <FileText className="h-10 w-10 text-[var(--accent)]" aria-hidden="true" />
                        <p className="mt-2 text-xs font-medium text-slate-200">PDF Certificate</p>
                        {cert.fileName && (
                          <p className="mt-1 max-w-[180px] truncate text-[11px] text-slate-400">
                            {cert.fileName}
                          </p>
                        )}
                      </div>
                    ) : (
                      <div className="flex flex-col items-center justify-center bg-gradient-to-br from-[#12152d] to-[#1a112c] p-4 text-center">
                        <Award className="h-9 w-9 text-[var(--accent)]/80" aria-hidden="true" />
                        <p className="mt-2 text-xs font-medium text-slate-400">
                          Preview unavailable
                        </p>
                      </div>
                    )}
                  </div>

                  {/* Details */}
                  <div className="flex flex-1 flex-col p-5">
                    <h3 className="text-lg font-semibold leading-snug text-white">{cert.title}</h3>
                    <p className="mt-1.5 text-xs text-slate-400">
                      <span>{cert.issuer}</span>
                      <span className="mx-1.5" aria-hidden="true">·</span>
                      <span>{cert.date}</span>
                    </p>
                    {cert.description && (
                      <p className="mt-3 flex-1 text-sm leading-relaxed text-slate-300">
                        {cert.description}
                      </p>
                    )}

                    <div className="mt-5 border-t border-white/10 pt-4">
                      {fileHref ? (
                        <div className="flex flex-wrap items-center gap-2">
                          {isPdf ? (
                            <a
                              href={fileHref}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex min-h-[40px] flex-1 items-center justify-center gap-1.5 rounded-lg border border-white/15 bg-white/5 px-3 text-xs font-medium text-slate-100 transition hover:border-[var(--accent)] hover:bg-white/10"
                            >
                              <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                              <span>View PDF</span>
                            </a>
                          ) : (
                            <button
                              type="button"
                              onClick={() => setActiveCert(cert)}
                              className="inline-flex min-h-[40px] flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-lg border border-white/15 bg-white/5 px-3 text-xs font-medium text-slate-100 transition hover:border-[var(--accent)] hover:bg-white/10"
                            >
                              <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                              <span>View</span>
                            </button>
                          )}
                          <a
                            href={fileHref}
                            download={cert.fileName || `${cert.title}.pdf`}
                            target="_blank"
                            rel="noopener noreferrer"
                            aria-label={`Download ${cert.title} certificate`}
                            className="inline-flex h-[40px] w-[40px] shrink-0 items-center justify-center rounded-lg border border-white/15 bg-white/5 text-slate-200 transition hover:border-[var(--accent)] hover:text-white"
                          >
                            <Download className="h-4 w-4" aria-hidden="true" />
                          </a>
                        </div>
                      ) : (
                        <p className="text-xs font-medium text-slate-400">
                          Certificate coming soon
                        </p>
                      )}
                    </div>
                  </div>
                </Card>
              </motion.div>
            );
          })}
        </div>
      </div>

      <Lightbox
        open={Boolean(activeCert)}
        onClose={() => setActiveCert(null)}
        title={activeCert?.title ?? ''}
        subtitle={activeCert ? `${activeCert.issuer} · ${activeCert.date}` : ''}
        imageUrl={activeCert?.fileUrl ?? ''}
        downloadName={activeCert?.fileName || undefined}
      />
    </section>
  );
}
