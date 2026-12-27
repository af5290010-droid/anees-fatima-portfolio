/**
 * Reusable ProjectCard with subtle 3D hover tilt and parallax image preview,
 * rendered inside the filterable Featured Projects section (#projects).
 */
import React, { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowUpRight, Code2, ExternalLink, Presentation } from 'lucide-react';
import { useReducedMotion } from '../../hooks/useReducedMotion';
import {
  collectProjectTags,
  filterProjectsByTag,
  isEditPlaceholder,
  safeHref,
} from '../../lib/portfolioMath';
import type { ProjectItem } from '../../types/portfolio';
import { Badge } from '../ui/Badge';

export function ProjectCard({ project }: { project: ProjectItem }) {
  const prefersReduced = useReducedMotion();
  const [tilt, setTilt] = useState({ rx: 0, ry: 0, px: 0, py: 0 });
  const [imgError, setImgError] = useState(false);

  const liveHref = safeHref(project.liveUrl);
  const githubHref = safeHref(project.githubUrl);
  const presentationHref = safeHref(project.presentationUrl);
  const imageHref = safeHref(project.imageUrl);

  const displayTags = project.technologies.filter((t) => !isEditPlaceholder(t));

  const onMouseMove = (event: React.MouseEvent<HTMLElement>) => {
    if (prefersReduced) return;
    const rect = event.currentTarget.getBoundingClientRect();
    const x = (event.clientX - rect.left) / rect.width - 0.5;
    const y = (event.clientY - rect.top) / rect.height - 0.5;
    setTilt({ rx: -y * 6, ry: x * 6, px: x * -10, py: y * -10 });
  };

  const onMouseLeave = () => setTilt({ rx: 0, ry: 0, px: 0, py: 0 });

  return (
    <article
      id={`project-${project.id}`}
      onMouseMove={onMouseMove}
      onMouseLeave={onMouseLeave}
      style={
        prefersReduced
          ? undefined
          : {
              transform: `perspective(1000px) rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg)`,
              transition: 'transform 180ms ease-out',
            }
      }
      className="glass-card flex h-full flex-col overflow-hidden rounded-2xl"
    >
      {/* Thumbnail with subtle parallax */}
      <div className="relative aspect-[16/10] w-full overflow-hidden border-b border-white/10 bg-[#0d1024]">
        {imageHref && !imgError ? (
          <img
            src={imageHref}
            alt={`${project.title} screenshot`}
            loading="lazy"
            referrerPolicy="no-referrer"
            onError={() => setImgError(true)}
            style={
              prefersReduced
                ? undefined
                : {
                    transform: `translate3d(${tilt.px}px, ${tilt.py}px, 0) scale(1.04)`,
                    transition: 'transform 200ms ease-out',
                  }
            }
            className="h-full w-full object-cover"
          />
        ) : (
          <div className="flex h-full w-full flex-col items-center justify-center bg-gradient-to-br from-[#121633] via-[#17122d] to-[#0b1f29] p-6 text-center">
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl border border-white/15 bg-white/5 text-[var(--accent)]">
              <Code2 className="h-7 w-7" aria-hidden="true" />
            </div>
            <p className="mt-3 text-base font-semibold text-white">{project.title}</p>
            <p className="mt-1 text-xs text-slate-400">
              Screenshot can be uploaded in Admin
            </p>
          </div>
        )}
      </div>

      {/* Body */}
      <div className="flex flex-1 flex-col p-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="text-xs text-slate-400">{project.context}</p>
          {project.featured && <Badge tone="accent">Featured</Badge>}
        </div>

        <h3 className="mt-2.5 text-2xl font-bold text-white">{project.title}</h3>
        <p className="mt-3 flex-1 text-[15px] leading-[1.7] text-slate-300">
          {project.description}
        </p>

        {/* Technology metadata (clean unboxed text with separators) */}
        <div className="mt-5 text-xs text-slate-400">
          <span className="font-medium text-slate-300">Tech: </span>
          {displayTags.length > 0 ? (
            displayTags.join(' · ')
          ) : (
            <span className="italic text-slate-500">[EDIT: add technologies in Admin]</span>
          )}
        </div>

        {/* Actions */}
        <div className="mt-6 flex flex-wrap items-center gap-2.5 border-t border-white/10 pt-5">
          {liveHref && (
            <a
              href={liveHref}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[42px] items-center gap-1.5 rounded-xl bg-gradient-to-r from-[var(--accent)] to-[var(--accent-secondary)] px-4 py-2 text-xs font-semibold text-slate-950 transition hover:brightness-110"
            >
              <span>Live Project</span>
              <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
            </a>
          )}
          {presentationHref && (
            <a
              href={presentationHref}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[42px] items-center gap-1.5 rounded-xl border border-white/15 bg-white/5 px-4 py-2 text-xs font-medium text-slate-100 transition hover:border-[var(--accent)] hover:bg-white/10"
            >
              <Presentation className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Presentation</span>
            </a>
          )}
          {githubHref && (
            <a
              href={githubHref}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[42px] items-center gap-1.5 rounded-xl border border-white/15 bg-white/5 px-4 py-2 text-xs font-medium text-slate-100 transition hover:border-[var(--accent)] hover:bg-white/10"
            >
              <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
              <span>GitHub</span>
            </a>
          )}
        </div>
      </div>
    </article>
  );
}

export function ProjectsSection({ projects }: { projects: ProjectItem[] }) {
  const prefersReduced = useReducedMotion();
  const [selectedTag, setSelectedTag] = useState('All');

  const tags = useMemo(() => ['All', ...collectProjectTags(projects)], [projects]);
  const filtered = useMemo(() => filterProjectsByTag(projects, selectedTag), [projects, selectedTag]);

  return (
    <section id="projects" aria-labelledby="projects-heading" className="relative py-20 sm:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mb-10 flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <motion.div
            initial={prefersReduced ? false : { opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.45 }}
            className="max-w-2xl"
          >
            <p className="text-xs font-medium tracking-wider text-[var(--accent)]">Featured Projects</p>
            <h2
              id="projects-heading"
              className="mt-2 text-[clamp(1.85rem,3.4vw,2.75rem)] leading-tight font-bold text-white"
            >
              Selected builds &amp; <span className="text-gradient-accent">live applications</span>
            </h2>
          </motion.div>

          {/* Interactive filter bar */}
          {tags.length > 1 && (
            <div
              role="group"
              aria-label="Filter projects by technology"
              className="flex flex-wrap items-center gap-1.5 rounded-xl border border-white/10 bg-white/[0.03] p-1"
            >
              {tags.map((tag) => {
                const active = selectedTag === tag;
                return (
                  <button
                    key={tag}
                    type="button"
                    onClick={() => setSelectedTag(tag)}
                    className={`min-h-[36px] cursor-pointer rounded-lg px-3.5 text-xs font-medium transition ${
                      active
                        ? 'bg-[var(--accent)] text-slate-950'
                        : 'text-slate-300 hover:bg-white/5 hover:text-white'
                    }`}
                  >
                    {tag}
                  </button>
                );
              })}
            </div>
          )}
        </div>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          {filtered.map((project, idx) => (
            <motion.div
              key={project.id}
              initial={prefersReduced ? false : { opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.15 }}
              transition={{ duration: 0.45, delay: idx * 0.06 }}
              className={filtered.length === 1 ? 'lg:col-span-2 lg:max-w-3xl' : ''}
            >
              <ProjectCard project={project} />
            </motion.div>
          ))}
        </div>

        {filtered.length === 0 && (
          <p className="mt-6 text-sm text-slate-400">No projects match the selected tag.</p>
        )}
      </div>
    </section>
  );
}
