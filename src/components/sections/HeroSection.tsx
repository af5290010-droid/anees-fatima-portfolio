/**
 * Hero section (#home) featuring a lazy-loaded Three.js neural-network sphere,
 * gradient name heading, typewriter title effect, circular profile photo with
 * animated gradient ring, availability badge, and primary CTAs.
 */
import { lazy, Suspense, useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowDownRight, Download, MapPin } from 'lucide-react';
import { useReducedMotion } from '../../hooks/useReducedMotion';
import { safeHref } from '../../lib/portfolioMath';
import type { AccentTheme, ProfileData } from '../../types/portfolio';
import { HeroSceneFallback } from '../3d/HeroScene';
import { Button } from '../ui/Button';
import { ErrorBoundary } from '../ui/ErrorBoundary';

const LazyHeroScene = lazy(() => import('../3d/HeroScene'));

function useTypewriter(words: string[], disabled: boolean): string {
  const safeWords = words.length > 0 ? words : ['Web Developer'];
  const [wordIndex, setWordIndex] = useState(0);
  const [subIndex, setSubIndex] = useState(safeWords[0].length);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    if (disabled) return;
    const current = safeWords[wordIndex % safeWords.length];

    let delay = deleting ? 45 : 80;
    if (!deleting && subIndex === current.length) {
      delay = 1800;
    } else if (deleting && subIndex === 0) {
      delay = 280;
    }

    const timer = window.setTimeout(() => {
      if (!deleting && subIndex < current.length) {
        setSubIndex((s) => s + 1);
      } else if (!deleting && subIndex === current.length) {
        setDeleting(true);
      } else if (deleting && subIndex > 0) {
        setSubIndex((s) => s - 1);
      } else {
        setDeleting(false);
        setWordIndex((w) => (w + 1) % safeWords.length);
      }
    }, delay);

    return () => window.clearTimeout(timer);
  }, [wordIndex, subIndex, deleting, disabled, safeWords]);

  if (disabled) return safeWords[0];
  return safeWords[wordIndex % safeWords.length].slice(0, subIndex);
}

export function HeroSection({
  profile,
  accent,
}: {
  profile: ProfileData;
  accent: AccentTheme;
}) {
  const prefersReduced = useReducedMotion();
  const [photoError, setPhotoError] = useState(false);
  const typedText = useTypewriter(profile.typewriterWords, prefersReduced);
  const cvHref = safeHref(profile.cvUrl);
  const photoHref = safeHref(profile.photoUrl);

  return (
    <section
      id="home"
      aria-label="Introduction"
      className="relative flex min-h-[calc(100vh-64px)] items-center overflow-hidden bg-[#0A0A14] py-16 sm:py-20 lg:py-24"
    >
      {/* Subtle architectural grid backdrop */}
      <div aria-hidden="true" className="bg-grid-pattern pointer-events-none absolute inset-0 opacity-65" />

      {/* Animated ambient gradient mesh */}
      <div
        aria-hidden="true"
        className="animate-blob-drift pointer-events-none absolute -top-24 -left-24 h-[420px] w-[420px] rounded-full opacity-20 blur-[120px]"
        style={{ background: 'var(--accent)' }}
      />
      <div
        aria-hidden="true"
        className="animate-blob-drift pointer-events-none absolute right-0 bottom-0 h-[380px] w-[380px] rounded-full opacity-18 blur-[120px]"
        style={{ background: 'var(--accent-secondary)', animationDelay: '-6s' }}
      />

      {/* Lazy-loaded 3D Neural Network Sphere wrapped in ErrorBoundary */}
      <ErrorBoundary fallback={<HeroSceneFallback accent={accent} />}>
        <Suspense fallback={<HeroSceneFallback accent={accent} />}>
          <LazyHeroScene accent={accent} />
        </Suspense>
      </ErrorBoundary>

      <div className="relative z-10 mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12 lg:gap-8">
          {/* Left column: primary typography & CTAs */}
          <motion.div
            initial={prefersReduced ? false : { opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55 }}
            className="lg:col-span-7"
          >
            {profile.showAvailabilityBadge && profile.availabilityBadge && (
              <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-[var(--accent)]/35 bg-[var(--accent-soft)] px-4 py-1.5 text-xs font-medium text-slate-100">
                <span className="h-2 w-2 rounded-full bg-[var(--accent)]" aria-hidden="true" />
                <span>{profile.availabilityBadge}</span>
              </div>
            )}

            <h1 className="text-[clamp(2.65rem,6vw,4.75rem)] leading-[1.06] font-bold tracking-tight">
              <span className="text-gradient-accent">{profile.name}</span>
            </h1>

            <div className="mt-4 flex min-h-[2.25rem] items-center text-[clamp(1.2rem,2.6vw,1.75rem)] font-medium text-slate-100">
              <span>{typedText}</span>
              {!prefersReduced && (
                <span
                  aria-hidden="true"
                  className="ml-1 inline-block h-[1.1em] w-[2px] animate-pulse bg-[var(--accent)]"
                />
              )}
            </div>

            <p className="mt-4 flex flex-wrap items-center gap-x-2 gap-y-1 text-sm text-slate-400">
              <span className="inline-flex items-center gap-1.5 whitespace-nowrap">
                <MapPin className="h-4 w-4 shrink-0 text-[var(--accent)]" aria-hidden="true" />
                <span>{profile.location}</span>
              </span>
              <span aria-hidden="true" className="hidden sm:inline">·</span>
              <span className="whitespace-nowrap">BS Computer Science Student</span>
            </p>

            <p className="mt-6 max-w-2xl text-[15px] leading-[1.7] text-slate-300 sm:text-base">
              {profile.heroIntro}
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3.5">
              {cvHref ? (
                <>
                  <a
                    href={cvHref}
                    download={profile.cvFileName || 'Anees-Fatima-CV.pdf'}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <Button variant="primary" size="lg" magnetic>
                      <Download className="h-4 w-4" aria-hidden="true" />
                      <span>Download CV</span>
                    </Button>
                  </a>
                  <a href="#contact">
                    <Button variant="secondary" size="lg" magnetic>
                      <span>Contact Me</span>
                      <ArrowDownRight className="h-4 w-4" aria-hidden="true" />
                    </Button>
                  </a>
                </>
              ) : (
                <>
                  <a href="#contact">
                    <Button variant="primary" size="lg" magnetic>
                      <span>Contact Me</span>
                      <ArrowDownRight className="h-4 w-4" aria-hidden="true" />
                    </Button>
                  </a>
                  <Button
                    variant="secondary"
                    size="lg"
                    disabled
                    title="CV will be available to download once uploaded by the owner in Admin."
                    className="border-white/15 bg-white/[0.04] text-slate-400"
                  >
                    <Download className="h-4 w-4" aria-hidden="true" />
                    <span>Download CV</span>
                  </Button>
                </>
              )}
            </div>
            {!cvHref && (
              <p className="mt-3 text-xs text-slate-400">
                Clean CV PDF upload pending — Download CV activates automatically once uploaded.
              </p>
            )}
          </motion.div>

          {/* Right column: circular profile photo with animated gradient ring */}
          <motion.div
            initial={prefersReduced ? false : { opacity: 0, scale: 0.94 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.6, delay: 0.1 }}
            className="flex justify-center lg:col-span-5 lg:justify-end"
          >
            <div className="relative flex h-64 w-64 items-center justify-center sm:h-72 sm:w-72 lg:h-80 lg:w-80">
              {/* Outer animated gradient ring */}
              <div
                aria-hidden="true"
                className={`gradient-ring absolute inset-0 rounded-full p-[3px] opacity-90 shadow-[0_0_60px_-14px_var(--accent-glow)] ${
                  prefersReduced ? '' : 'animate-slow-spin'
                }`}
              />
              {/* Inner container */}
              <div className="relative z-10 flex h-[calc(100%-8px)] w-[calc(100%-8px)] items-center justify-center overflow-hidden rounded-full border-4 border-[#0A0A14] bg-gradient-to-br from-[#14142b] via-[#0f1021] to-[#1c1030]">
                {photoHref && !photoError ? (
                  <img
                    src={photoHref}
                    alt={`${profile.name} portrait`}
                    referrerPolicy="no-referrer"
                    onError={() => setPhotoError(true)}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <div className="flex h-full w-full flex-col items-center justify-center text-center">
                    <span className="text-gradient-accent text-6xl font-bold tracking-tight sm:text-7xl">
                      {profile.initials || 'AF'}
                    </span>
                    <span className="mt-2 text-xs font-medium tracking-wide text-slate-400">
                      {profile.name}
                    </span>
                  </div>
                )}
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
