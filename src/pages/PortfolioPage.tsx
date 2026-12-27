/**
 * Main public portfolio route (/) assembling Navbar, all 9 sections in exact order,
 * CursorGlow, SeoHead, skip-to-content link, and Footer.
 */
import { useCallback, useState } from 'react';
import { useSiteContent } from '../hooks/useSiteContent';
import { SeoHead } from '../components/SeoHead';
import { CursorGlow } from '../components/ui/CursorGlow';
import { Navbar } from '../components/sections/Navbar';
import { HeroSection } from '../components/sections/HeroSection';
import { AboutSection } from '../components/sections/AboutSection';
import { SkillsSection } from '../components/sections/SkillsSection';
import { ProjectsSection } from '../components/sections/ProjectsSection';
import { ExperienceSection } from '../components/sections/ExperienceSection';
import { CertificationsSection } from '../components/sections/CertificationsSection';
import { EducationSection } from '../components/sections/EducationSection';
import { ResumeSection } from '../components/sections/ResumeSection';
import { ServicesSection } from '../components/sections/ServicesSection';
import { ContactSection } from '../components/sections/ContactSection';
import { Footer } from '../components/sections/Footer';

export function PortfolioPage() {
  const { data, activeAccent, setAccentPreview, submitMessage } = useSiteContent();
  const [preselectedService, setPreselectedService] = useState('');

  const handleRequestService = useCallback((serviceTitle: string) => {
    setPreselectedService(serviceTitle);
    const contactEl = document.getElementById('contact');
    if (contactEl) {
      contactEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }, []);

  const { sections } = data.settings;

  return (
    <div className="relative min-h-screen bg-[#0A0A14] text-slate-100">
      <SeoHead settings={data.settings} />
      <CursorGlow />

      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-[100] focus:rounded-lg focus:bg-[var(--accent)] focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-slate-950"
      >
        Skip to content
      </a>

      <Navbar
        profile={data.profile}
        sections={sections}
        activeAccent={activeAccent}
        onSelectAccent={setAccentPreview}
      />

      <main id="main-content" className="relative z-10">
        <HeroSection profile={data.profile} accent={activeAccent} />

        {sections.about && <AboutSection data={data} />}
        {sections.skills && <SkillsSection skills={data.skills} />}
        {sections.projects && <ProjectsSection projects={data.projects} />}
        {sections.experience && <ExperienceSection achievements={data.achievements} />}
        {sections.certifications && <CertificationsSection certifications={data.certifications} />}
        {sections.education && <EducationSection education={data.education} />}
        {sections.resume && <ResumeSection profile={data.profile} />}
        {sections.services && (
          <ServicesSection services={data.services} onRequestService={handleRequestService} />
        )}
        {sections.contact && (
          <ContactSection
            profile={data.profile}
            services={data.services}
            preselectedService={preselectedService}
            onSubmitMessage={submitMessage}
          />
        )}
      </main>

      <Footer profile={data.profile} />
    </div>
  );
}
