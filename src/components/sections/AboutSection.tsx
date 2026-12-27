/**
 * About section (#about) presenting the 3-paragraph biography, career objective,
 * and 4 animated stat counters computed dynamically from live portfolio data.
 */
import { useEffect, useRef, useState } from 'react';
import { motion, useInView } from 'framer-motion';
import { Target } from 'lucide-react';
import { useReducedMotion } from '../../hooks/useReducedMotion';
import { computePortfolioStats } from '../../lib/portfolioMath';
import type { PortfolioData } from '../../types/portfolio';
import { Card } from '../ui/Card';

function AnimatedCounter({ value }: { value: number }) {
  const prefersReduced = useReducedMotion();
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, amount: 0.4 });
  const [display, setDisplay] = useState(prefersReduced ? value : 0);

  useEffect(() => {
    if (prefersReduced) {
      setDisplay(value);
      return;
    }
    if (!inView) return;

    const start = performance.now();
    const duration = 850;
    let rafId = 0;

    const tick = (now: number) => {
      const progress = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - progress, 3);
      setDisplay(Math.round(eased * value));
      if (progress < 1) {
        rafId = requestAnimationFrame(tick);
      }
    };
    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [inView, value, prefersReduced]);

  return (
    <span ref={ref} className="tabular-nums">
      {display}
    </span>
  );
}

export function AboutSection({ data }: { data: PortfolioData }) {
  const prefersReduced = useReducedMotion();
  const stats = computePortfolioStats(
    data.projects,
    data.achievements,
    data.certifications,
    data.profile.educationStartYear || 2024,
  );

  const statCards = [
    {
      label: 'Live Projects',
      value: stats.liveProjects,
      detail: 'Deployed with public live links',
    },
    {
      label: 'Hackathons & Competitions',
      value: stats.hackathonsAndCompetitions,
      detail: 'Hackathon and competition entries',
    },
    {
      label: 'Certifications & Workshops',
      value: stats.certificationsAndWorkshops,
      detail: 'Completed training credentials',
    },
    {
      label: 'Years of Study',
      value: stats.yearsOfStudy,
      detail: `BS CS started in ${data.profile.educationStartYear || 2024}`,
    },
  ];

  return (
    <section id="about" aria-labelledby="about-heading" className="relative py-20 sm:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={prefersReduced ? false : { opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.45 }}
          className="mb-12 max-w-2xl"
        >
          <p className="text-xs font-medium tracking-wider text-[var(--accent)]">About Me</p>
          <h2
            id="about-heading"
            className="mt-2 text-[clamp(1.85rem,3.4vw,2.75rem)] leading-tight font-bold text-white"
          >
            Turning ideas into <span className="text-gradient-accent">working solutions</span>
          </h2>
        </motion.div>

        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
          {/* 3-paragraph bio */}
          <motion.div
            initial={prefersReduced ? false : { opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.45 }}
            className="space-y-5 text-[15px] leading-[1.75] text-slate-300 lg:col-span-7 sm:text-base"
          >
            {data.profile.aboutParagraphs.map((para, idx) => (
              <p key={idx}>{para}</p>
            ))}
          </motion.div>

          {/* Career objective card */}
          <motion.div
            initial={prefersReduced ? false : { opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.45, delay: 0.08 }}
            className="lg:col-span-5"
          >
            <Card padding="lg" className="h-full">
              <div className="mb-4 inline-flex h-11 w-11 items-center justify-center rounded-xl bg-[var(--accent-soft)] text-[var(--accent)]">
                <Target className="h-5 w-5" aria-hidden="true" />
              </div>
              <h3 className="text-xl font-semibold text-white">Career Objective</h3>
              <p className="mt-3 text-[15px] leading-[1.75] text-slate-300">
                {data.profile.careerObjective}
              </p>
              <div className="mt-6 border-t border-white/10 pt-4 text-xs text-slate-400">
                <span>Based in {data.profile.location}</span>
                <span className="mx-2" aria-hidden="true">·</span>
                <span>UVAS Lahore (2024 - 2028)</span>
              </div>
            </Card>
          </motion.div>
        </div>

        {/* 4 computed stat cards */}
        <div className="mt-10 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {statCards.map((stat, idx) => (
            <motion.div
              key={stat.label}
              initial={prefersReduced ? false : { opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.4, delay: idx * 0.06 }}
            >
              <Card className="h-full text-left">
                <p className="text-gradient-accent text-4xl font-bold tracking-tight">
                  <AnimatedCounter value={stat.value} />
                </p>
                <p className="mt-2 text-sm font-semibold text-white">{stat.label}</p>
                <p className="mt-1 text-xs text-slate-400">{stat.detail}</p>
              </Card>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
