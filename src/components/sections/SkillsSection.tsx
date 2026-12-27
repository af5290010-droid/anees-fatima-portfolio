/**
 * Skills section (#skills) with 4 category cards, optional scroll-animated
 * proficiency bars (shown only when owner sets a level), a rotating 3D orbit
 * of technology icons, and a scrolling tech marquee.
 */
import { motion } from 'framer-motion';
import { useReducedMotion } from '../../hooks/useReducedMotion';
import type { SkillCategory } from '../../types/portfolio';
import { Card } from '../ui/Card';
import { SkillIcon } from '../ui/SkillIcon';

const ORBIT_SKILLS = [
  { label: 'Python', iconKey: 'code', angle: 0 },
  { label: 'CSS', iconKey: 'palette', angle: 60 },
  { label: 'PHP', iconKey: 'server', angle: 120 },
  { label: 'SQL', iconKey: 'database', angle: 180 },
  { label: 'Power BI', iconKey: 'bar-chart', angle: 240 },
  { label: 'Excel', iconKey: 'table', angle: 300 },
];

export function SkillsSection({ skills }: { skills: SkillCategory[] }) {
  const prefersReduced = useReducedMotion();
  const marqueeLabels = skills.flatMap((cat) => cat.items.map((item) => item.name));

  return (
    <section id="skills" aria-labelledby="skills-heading" className="relative overflow-hidden py-20 sm:py-24">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-1/3 right-0 h-[360px] w-[360px] rounded-full opacity-14 blur-[120px]"
        style={{ background: 'var(--accent-tertiary)' }}
      />

      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mb-12 grid grid-cols-1 items-center gap-10 lg:grid-cols-12">
          <motion.div
            initial={prefersReduced ? false : { opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.45 }}
            className="lg:col-span-7"
          >
            <p className="text-xs font-medium tracking-wider text-[var(--accent)]">Skills &amp; Toolkit</p>
            <h2
              id="skills-heading"
              className="mt-2 text-[clamp(1.85rem,3.4vw,2.75rem)] leading-tight font-bold text-white"
            >
              Capabilities across <span className="text-gradient-accent">web, AI, and data</span>
            </h2>
            <p className="mt-4 max-w-xl text-[15px] leading-[1.7] text-slate-300">
              Hands-on foundation in frontend and backend web development, agentic AI workflows,
              database querying, spreadsheet analytics, and interactive reporting.
            </p>
          </motion.div>

          {/* 3D CSS rotating orbit of technology icons */}
          <div className="flex justify-center lg:col-span-5 lg:justify-end">
            <div
              aria-label="Orbiting core technologies"
              className="relative flex h-60 w-60 items-center justify-center sm:h-64 sm:w-64"
              style={{ perspective: '800px' }}
            >
              <div
                aria-hidden="true"
                className="absolute inset-4 rounded-full border border-white/10"
                style={{ transform: 'rotateX(62deg)' }}
              />
              <div
                aria-hidden="true"
                className="absolute inset-10 rounded-full border border-[var(--accent)]/25"
                style={{ transform: 'rotateY(58deg)' }}
              />
              <div className="relative z-10 flex h-16 w-16 items-center justify-center rounded-2xl border border-[var(--accent)]/40 bg-[var(--accent-soft)] text-sm font-bold text-[var(--accent)] shadow-[0_0_30px_var(--accent-glow)]">
                AI &amp; Web
              </div>

              <div
                className={`absolute inset-0 ${prefersReduced ? '' : 'animate-slow-spin'}`}
                style={{ animationDuration: '20s' }}
              >
                {ORBIT_SKILLS.map((item) => {
                  const rad = (item.angle * Math.PI) / 180;
                  const r = 98;
                  const x = Math.cos(rad) * r;
                  const y = Math.sin(rad) * r;
                  return (
                    <div
                      key={item.label}
                      title={item.label}
                      style={{
                        left: `calc(50% + ${x}px - 22px)`,
                        top: `calc(50% + ${y}px - 22px)`,
                      }}
                      className="absolute flex h-11 w-11 items-center justify-center rounded-xl border border-white/15 bg-[#121226]/90 text-slate-100 shadow-lg"
                    >
                      <SkillIcon iconKey={item.iconKey} className="h-5 w-5 text-[var(--accent)]" />
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>

        {/* 4 category cards */}
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          {skills.map((category, catIdx) => (
            <motion.div
              key={category.id}
              initial={prefersReduced ? false : { opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.15 }}
              transition={{ duration: 0.4, delay: catIdx * 0.06 }}
            >
              <Card className="h-full">
                <h3 className="text-xl font-semibold text-white">{category.name}</h3>
                {category.description && (
                  <p className="mt-1.5 text-sm text-slate-400">{category.description}</p>
                )}

                <ul className="mt-5 space-y-3.5">
                  {category.items.map((skill) => {
                    const hasLevel = typeof skill.level === 'number' && skill.level >= 0 && skill.level <= 100;
                    return (
                      <li key={skill.id} className="space-y-1.5">
                        <div className="flex items-center justify-between gap-3">
                          <div className="flex min-w-0 items-center gap-3">
                            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-white/10 bg-white/[0.04] text-[var(--accent)]">
                              <SkillIcon iconKey={skill.iconKey} className="h-4 w-4" />
                            </span>
                            <span className="truncate text-sm font-medium text-slate-100">
                              {skill.name}
                            </span>
                          </div>
                          {hasLevel && (
                            <span className="shrink-0 font-mono text-xs text-[var(--accent)] tabular-nums">
                              {skill.level}%
                            </span>
                          )}
                        </div>
                        {hasLevel && (
                          <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/10">
                            <motion.div
                              initial={prefersReduced ? false : { scaleX: 0 }}
                              whileInView={{ scaleX: (skill.level as number) / 100 }}
                              viewport={{ once: true, amount: 0.3 }}
                              transition={{ duration: 0.75, ease: [0.16, 1, 0.3, 1] }}
                              style={{ transformOrigin: 'left center' }}
                              className="h-full w-full rounded-full bg-gradient-to-r from-[var(--accent)] to-[var(--accent-secondary)]"
                            />
                          </div>
                        )}
                      </li>
                    );
                  })}
                </ul>
              </Card>
            </motion.div>
          ))}
        </div>
      </div>

      {/* Scrolling tech marquee */}
      {marqueeLabels.length > 0 && (
        <div
          aria-hidden="true"
          className="mt-16 overflow-hidden border-y border-white/8 bg-white/[0.02] py-4"
        >
          <div className="animate-marquee flex w-max items-center gap-8 whitespace-nowrap text-sm font-medium text-slate-400">
            {[...marqueeLabels, ...marqueeLabels].map((label, idx) => (
              <span key={`${label}-${idx}`} className="flex items-center gap-8">
                <span>{label}</span>
                <span className="h-1.5 w-1.5 rounded-full bg-[var(--accent)]/60" />
              </span>
            ))}
          </div>
        </div>
      )}
    </section>
  );
}
