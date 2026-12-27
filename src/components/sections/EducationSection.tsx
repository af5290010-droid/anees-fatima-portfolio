/**
 * Education section (#education) timeline with collapsible "Academic Achievements"
 * panels for marks/grades/core subjects. GPA/CGPA stays hidden unless filled in.
 */
import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ChevronDown, GraduationCap } from 'lucide-react';
import { useReducedMotion } from '../../hooks/useReducedMotion';
import type { EducationItem } from '../../types/portfolio';
import { Card } from '../ui/Card';

export function EducationSection({ education }: { education: EducationItem[] }) {
  const prefersReduced = useReducedMotion();
  const [expandedIds, setExpandedIds] = useState<Record<string, boolean>>({});

  const toggle = (id: string) => {
    setExpandedIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  return (
    <section id="education" aria-labelledby="education-heading" className="relative py-20 sm:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={prefersReduced ? false : { opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.45 }}
          className="mb-12 max-w-2xl"
        >
          <p className="text-xs font-medium tracking-wider text-[var(--accent)]">Education</p>
          <h2
            id="education-heading"
            className="mt-2 text-[clamp(1.85rem,3.4vw,2.75rem)] leading-tight font-bold text-white"
          >
            Academic <span className="text-gradient-accent">foundation</span>
          </h2>
        </motion.div>

        <div className="space-y-6">
          {education.map((edu, idx) => {
            const hasAchievements = Boolean(
              edu.grade || edu.marks || edu.board || edu.coreSubjects || edu.highlights,
            );
            const isOpen = Boolean(expandedIds[edu.id]);

            return (
              <motion.div
                key={edu.id}
                initial={prefersReduced ? false : { opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.15 }}
                transition={{ duration: 0.4, delay: idx * 0.06 }}
              >
                <Card>
                  <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                    <div className="flex items-start gap-4">
                      <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-white/10 bg-[var(--accent-soft)] text-[var(--accent)]">
                        <GraduationCap className="h-6 w-6" aria-hidden="true" />
                      </div>
                      <div>
                        <h3 className="text-xl font-bold text-white">{edu.degree}</h3>
                        <p className="mt-1 text-sm font-medium text-slate-300">{edu.institution}</p>
                        {edu.focus && (
                          <p className="mt-2 text-sm text-slate-400">
                            <span className="font-medium text-slate-300">Focus: </span>
                            {edu.focus}
                          </p>
                        )}
                        {edu.gpa && edu.gpa.trim() !== '' && (
                          <p className="mt-2 text-sm text-[var(--accent)] tabular-nums">
                            GPA / CGPA: {edu.gpa}
                          </p>
                        )}
                      </div>
                    </div>

                    <p className="shrink-0 font-mono text-sm text-slate-400 tabular-nums sm:text-right">
                      {edu.period}
                    </p>
                  </div>

                  {hasAchievements && (
                    <div className="mt-5 border-t border-white/10 pt-4">
                      <button
                        type="button"
                        onClick={() => toggle(edu.id)}
                        aria-expanded={isOpen}
                        className="inline-flex min-h-[40px] cursor-pointer items-center gap-2 text-sm font-medium text-[var(--accent)] transition hover:underline"
                      >
                        <span>Academic Achievements</span>
                        <ChevronDown
                          className={`h-4 w-4 transition-transform duration-200 ${isOpen ? 'rotate-180' : ''}`}
                          aria-hidden="true"
                        />
                      </button>

                      <AnimatePresence initial={false}>
                        {isOpen && (
                          <motion.div
                            initial={{ opacity: 0, height: 0 }}
                            animate={{ opacity: 1, height: 'auto' }}
                            exit={{ opacity: 0, height: 0 }}
                            transition={{ duration: 0.22 }}
                            className="overflow-hidden"
                          >
                            <dl className="mt-4 grid grid-cols-1 gap-3 text-sm sm:grid-cols-2 lg:grid-cols-3">
                              {edu.grade && (
                                <div>
                                  <dt className="text-xs text-slate-400">Grade</dt>
                                  <dd className="mt-0.5 font-medium text-white">{edu.grade}</dd>
                                </div>
                              )}
                              {edu.marks && (
                                <div>
                                  <dt className="text-xs text-slate-400">Marks</dt>
                                  <dd className="mt-0.5 font-medium text-white tabular-nums">
                                    {edu.marks}
                                  </dd>
                                </div>
                              )}
                              {edu.board && (
                                <div>
                                  <dt className="text-xs text-slate-400">Board</dt>
                                  <dd className="mt-0.5 text-slate-200">{edu.board}</dd>
                                </div>
                              )}
                              {edu.coreSubjects && (
                                <div className="sm:col-span-2 lg:col-span-2">
                                  <dt className="text-xs text-slate-400">Core Subjects</dt>
                                  <dd className="mt-0.5 text-slate-200">{edu.coreSubjects}</dd>
                                </div>
                              )}
                              {edu.highlights && (
                                <div className="sm:col-span-2 lg:col-span-3">
                                  <dt className="text-xs text-slate-400">Highlights</dt>
                                  <dd className="mt-0.5 text-slate-300">{edu.highlights}</dd>
                                </div>
                              )}
                            </dl>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>
                  )}
                </Card>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
