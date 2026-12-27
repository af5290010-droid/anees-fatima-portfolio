/**
 * Sticky glassmorphic top navigation bar with initials wordmark, section links
 * with active scroll tracking, accent theme switcher, Download CV button, and
 * animated mobile menu.
 */
import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Download, Menu, X } from 'lucide-react';
import { ACCENT_THEMES } from '../../lib/theme';
import { safeHref } from '../../lib/portfolioMath';
import type { AccentTheme, ProfileData, SectionVisibility } from '../../types/portfolio';

interface NavbarProps {
  profile: ProfileData;
  sections: SectionVisibility;
  activeAccent: AccentTheme;
  onSelectAccent: (accent: AccentTheme) => void;
}

const ALL_NAV_LINKS: Array<{ id: keyof SectionVisibility; label: string; href: string }> = [
  { id: 'about', label: 'About', href: '#about' },
  { id: 'skills', label: 'Skills', href: '#skills' },
  { id: 'projects', label: 'Projects', href: '#projects' },
  { id: 'experience', label: 'Experience', href: '#experience' },
  { id: 'certifications', label: 'Certificates', href: '#certifications' },
  { id: 'education', label: 'Education', href: '#education' },
  { id: 'services', label: 'Services', href: '#services' },
  { id: 'contact', label: 'Contact', href: '#contact' },
];

export function Navbar({ profile, sections, activeAccent, onSelectAccent }: NavbarProps) {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [activeId, setActiveId] = useState<string>('home');

  const navLinks = ALL_NAV_LINKS.filter((link) => sections[link.id]);
  const cvHref = safeHref(profile.cvUrl);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    const sectionIds = ['home', ...navLinks.map((l) => l.id)];
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);
        if (visible[0]?.target.id) {
          setActiveId(visible[0].target.id);
        }
      },
      { rootMargin: '-25% 0px -55% 0px', threshold: [0.1, 0.35, 0.6] },
    );

    sectionIds.forEach((id) => {
      const el = document.getElementById(id);
      if (el) observer.observe(el);
    });
    return () => observer.disconnect();
  }, [navLinks.length]);

  useEffect(() => {
    if (!mobileOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMobileOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [mobileOpen]);

  return (
    <header
      className={`sticky top-0 z-50 w-full transition-colors duration-200 ${
        scrolled
          ? 'border-b border-white/10 bg-[#0A0A14]/82 backdrop-blur-xl'
          : 'border-b border-transparent bg-[#0A0A14]/45 backdrop-blur-md'
      }`}
    >
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        {/* Brand mark */}
        <a
          href="#home"
          onClick={() => setMobileOpen(false)}
          aria-label={`${profile.name} home`}
          className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-white/15 bg-white/[0.05] text-sm font-bold tracking-tight text-white transition hover:border-[var(--accent)]"
        >
          <span className="text-gradient-accent">{profile.initials || 'AF'}</span>
        </a>

        {/* Desktop navigation */}
        <nav aria-label="Primary navigation" className="hidden items-center gap-5 xl:flex">
          {navLinks.map((link) => {
            const isActive = activeId === link.id;
            return (
              <a
                key={link.id}
                href={link.href}
                className={`relative shrink-0 whitespace-nowrap py-1 text-sm font-medium transition-colors ${
                  isActive ? 'text-white' : 'text-slate-400 hover:text-slate-100'
                }`}
              >
                {link.label}
                {isActive && (
                  <motion.span
                    layoutId="nav-active-underline"
                    className="absolute right-0 -bottom-0.5 left-0 h-[2px] rounded-full bg-gradient-to-r from-[var(--accent)] to-[var(--accent-secondary)]"
                  />
                )}
              </a>
            );
          })}
        </nav>

        {/* Actions */}
        <div className="flex shrink-0 items-center gap-2.5">
          {/* Accent switcher */}
          <div
            role="group"
            aria-label="Accent colour switcher"
            className="hidden items-center gap-1.5 rounded-xl border border-white/10 bg-white/[0.04] px-2 py-1.5 sm:flex"
          >
            {ACCENT_THEMES.map((theme) => {
              const selected = activeAccent === theme.id;
              return (
                <button
                  key={theme.id}
                  type="button"
                  onClick={() => onSelectAccent(theme.id)}
                  aria-label={`Switch accent theme to ${theme.label}`}
                  aria-pressed={selected}
                  title={theme.label}
                  className={`h-4 w-4 cursor-pointer rounded-full transition-transform ${
                    selected ? 'scale-115 ring-2 ring-white ring-offset-2 ring-offset-[#0A0A14]' : 'opacity-70 hover:scale-110 hover:opacity-100'
                  }`}
                  style={{ backgroundColor: theme.hex }}
                />
              );
            })}
          </div>

          {/* Download CV button */}
          {cvHref ? (
            <a
              href={cvHref}
              download={profile.cvFileName || 'Anees-Fatima-CV.pdf'}
              target="_blank"
              rel="noopener noreferrer"
              className="hidden min-h-[40px] shrink-0 items-center gap-2 whitespace-nowrap rounded-xl bg-gradient-to-r from-[var(--accent)] via-[var(--accent-secondary)] to-[var(--accent-tertiary)] px-4 py-2 text-xs font-semibold text-slate-950 transition hover:brightness-110 sm:inline-flex"
            >
              <Download className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Download CV</span>
            </a>
          ) : (
            <button
              type="button"
              disabled
              title="CV will be available once uploaded by the owner."
              className="hidden min-h-[40px] shrink-0 cursor-not-allowed items-center gap-2 whitespace-nowrap rounded-xl border border-white/15 bg-white/5 px-4 py-2 text-xs font-medium text-slate-400 sm:inline-flex"
            >
              <Download className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Download CV</span>
            </button>
          )}

          {/* Mobile menu toggle */}
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileOpen}
            className="flex h-11 w-11 shrink-0 cursor-pointer items-center justify-center rounded-xl border border-white/15 bg-white/5 text-slate-100 transition hover:border-[var(--accent)] xl:hidden"
          >
            {mobileOpen ? <X className="h-5 w-5" aria-hidden="true" /> : <Menu className="h-5 w-5" aria-hidden="true" />}
          </button>
        </div>
      </div>

      {/* Animated mobile drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.2 }}
            className="overflow-hidden border-b border-white/10 bg-[#0d0d1a]/95 backdrop-blur-xl xl:hidden"
          >
            <nav aria-label="Mobile navigation" className="mx-auto flex max-w-7xl flex-col gap-1 px-4 py-4 sm:px-6">
              {navLinks.map((link) => (
                <a
                  key={link.id}
                  href={link.href}
                  onClick={() => setMobileOpen(false)}
                  className={`flex min-h-[44px] items-center rounded-xl px-4 text-sm font-medium transition ${
                    activeId === link.id
                      ? 'bg-[var(--accent-soft)] text-[var(--accent)]'
                      : 'text-slate-200 hover:bg-white/5'
                  }`}
                >
                  {link.label}
                </a>
              ))}

              <div className="mt-3 flex flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-4">
                <div className="flex items-center gap-2">
                  <span className="text-xs text-slate-400">Theme:</span>
                  {ACCENT_THEMES.map((theme) => (
                    <button
                      key={theme.id}
                      type="button"
                      onClick={() => onSelectAccent(theme.id)}
                      aria-label={`Switch accent theme to ${theme.label}`}
                      aria-pressed={activeAccent === theme.id}
                      className={`h-7 w-7 cursor-pointer rounded-full transition ${
                        activeAccent === theme.id ? 'ring-2 ring-white ring-offset-2 ring-offset-[#0d0d1a]' : 'opacity-75'
                      }`}
                      style={{ backgroundColor: theme.hex }}
                    />
                  ))}
                </div>

                {cvHref ? (
                  <a
                    href={cvHref}
                    download={profile.cvFileName || 'Anees-Fatima-CV.pdf'}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-gradient-to-r from-[var(--accent)] to-[var(--accent-secondary)] px-4 text-xs font-semibold text-slate-950"
                  >
                    <Download className="h-4 w-4" aria-hidden="true" />
                    <span>Download CV</span>
                  </a>
                ) : (
                  <span className="text-xs text-slate-400">CV upload pending</span>
                )}
              </div>
            </nav>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
