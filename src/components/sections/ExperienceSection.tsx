/**
 * Achievements and Experience section (#experience) with a vertical glowing
 * timeline that draws on scroll, node markers, Runner-Up trophy badge, and
 * project anchor linking.
 */
import { useRef } from 'react';
import { motion, useScroll, useTransform } from 'framer-motion';
import { ArrowUpRight, Trophy } from 'lucide-react';
import { useReducedMotion } from '../../hooks/useReducedMotion';
import type { AchievementItem } from '../../types/portfolio';
import { Badge } from '../ui/Badge';
import { Card } from '../ui/Card';

export function ExperienceSection({ achievements }: { achievements: AchievementItem[] }) {
  const prefersReduced = useReducedMotion();
  const containerRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ['start 80%', 'end 60%'],
  });
  const lineScaleY = useTransform(scrollYProgress, [0, 1], [0, 1]);

  return (
    <section id="experience" aria-labelledby="experience-heading" className="relative py-20 sm:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={prefersReduced ? false : { opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.45 }}
          className="mb-12 max-w-2xl"
        >
          <p className="text-xs font-medium tracking-wider text-[var(--accent)]">
            Achievements &amp; Experience
          </p>
          <h2
            id="experience-heading"
            className="mt-2 text-[clamp(1.85rem,3.4vw,2.75rem)] leading-tight font-bold text-white"
          >
            Hackathons, competitions &amp; <span className="text-gradient-accent">workshops</span>
          </h2>
        </motion.div>

        <div ref={containerRef} className="relative ml-3 sm:ml-6">
          {/* Base track */}
          <div
            aria-hidden="true"
            className="absolute top-2 bottom-2 left-0 w-[2px] bg-white/10"
          />
          {/* Scroll-drawing glowing timeline line */}
          <motion.div
            aria-hidden="true"
            style={{
              scaleY: prefersReduced ? 1 : lineScaleY,
              transformOrigin: 'top center',
            }}
            className="absolute top-2 bottom-2 left-0 w-[2px] bg-gradient-to-b from-[var(--accent)] via-[var(--accent-secondary)] to-[var(--accent-tertiary)] shadow-[0_0_16px_var(--accent-glow)]"
          />

          <div className="space-y-8 pl-8 sm:pl-12">
            {achievements.map((item, idx) => (
              <motion.div
                key={item.id}
                initial={prefersReduced ? false : { opacity: 0, x: -14 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.45, delay: idx * 0.08 }}
                className="relative"
              >
                {/* Timeline node */}
                <span
                  aria-hidden="true"
                  className="absolute top-7 -left-[39px] flex h-4 w-4 items-center justify-center rounded-full border-2 border-[var(--accent)] bg-[#0A0A14] shadow-[0_0_12px_var(--accent-glow)] sm:-left-[55px]"
                >
                  <span className="h-1.5 w-1.5 rounded-full bg-[var(--accent)]" />
                </span>

                <Card>
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <p className="text-xs text-slate-400">
                      <span className="font-medium text-slate-200">{item.type}</span>
                      <span className="mx-2" aria-hidden="true">·</span>
                      <span>{item.date}</span>
                    </p>

                    {item.badgeText && (
                      <Badge tone="amber" className="shadow-[0_0_18px_rgba(245,158,11,0.22)]">
                        <Trophy className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>{item.badgeText}</span>
                      </Badge>
                    )}
                  </div>

                  <h3 className="mt-2.5 text-xl font-bold text-white">{item.title}</h3>
                  <p className="mt-2.5 text-[15px] leading-[1.7] text-slate-300">
                    {item.description}
                  </p>

                  {item.linkedProjectId && (
                    <div className="mt-4">
                      <a
                        href={`#project-${item.linkedProjectId}`}
                        className="inline-flex min-h-[38px] items-center gap-1.5 text-sm font-medium text-[var(--accent)] transition hover:underline"
                      >
                        <span>View AI Commander project</span>
                        <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                      </a>
                    </div>
                  )}
                </Card>
              </motion.div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
