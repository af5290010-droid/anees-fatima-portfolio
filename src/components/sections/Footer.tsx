/**
 * Site footer with owner name, automatic copyright year, quick section links,
 * social links, Admin link, and animated Back to Top button.
 */
import { ArrowUp, Mail } from 'lucide-react';
import { Link } from 'react-router-dom';
import { safeHref } from '../../lib/portfolioMath';
import type { ProfileData } from '../../types/portfolio';

export function Footer({ profile }: { profile: ProfileData }) {
  const year = new Date().getFullYear();
  const linkedinHref = safeHref(profile.linkedin);
  const githubHref = safeHref(profile.github);

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <footer className="border-t border-white/10 bg-[#080812] py-12">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-8 md:flex-row md:items-center">
          <div>
            <p className="text-lg font-bold text-white">{profile.name}</p>
            <p className="mt-1 text-xs text-slate-400">
              {profile.location} · &copy; {year} {profile.name}
            </p>
          </div>

          <nav aria-label="Footer quick links" className="flex flex-wrap items-center gap-x-6 gap-y-2 text-sm text-slate-400">
            <a href="#about" className="transition hover:text-white">About</a>
            <a href="#projects" className="transition hover:text-white">Projects</a>
            <a href="#certifications" className="transition hover:text-white">Certifications</a>
            <a href="#services" className="transition hover:text-white">Services</a>
            <a href="#contact" className="transition hover:text-white">Contact</a>
            <Link to="/admin" className="transition hover:text-[var(--accent)]">Admin</Link>
          </nav>

          <div className="flex items-center gap-3">
            <a
              href={`mailto:${profile.email}`}
              aria-label={`Email ${profile.name}`}
              className="flex h-10 w-10 items-center justify-center rounded-xl border border-white/15 bg-white/5 text-slate-200 transition hover:border-[var(--accent)] hover:text-white"
            >
              <Mail className="h-4 w-4" aria-hidden="true" />
            </a>
            {linkedinHref && (
              <a
                href={linkedinHref}
                target="_blank"
                rel="noopener noreferrer"
                className="flex h-10 items-center justify-center rounded-xl border border-white/15 bg-white/5 px-3 text-xs font-medium text-slate-200 transition hover:border-[var(--accent)] hover:text-white"
              >
                in
              </a>
            )}
            {githubHref && (
              <a
                href={githubHref}
                target="_blank"
                rel="noopener noreferrer"
                className="flex h-10 items-center justify-center rounded-xl border border-white/15 bg-white/5 px-3 text-xs font-medium text-slate-200 transition hover:border-[var(--accent)] hover:text-white"
              >
                GH
              </a>
            )}
            <button
              type="button"
              onClick={scrollToTop}
              aria-label="Back to top"
              className="inline-flex h-10 cursor-pointer items-center gap-1.5 rounded-xl border border-white/15 bg-white/5 px-3.5 text-xs font-medium text-slate-100 transition hover:-translate-y-0.5 hover:border-[var(--accent)] hover:text-white"
            >
              <ArrowUp className="h-4 w-4" aria-hidden="true" />
              <span>Top</span>
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
}
