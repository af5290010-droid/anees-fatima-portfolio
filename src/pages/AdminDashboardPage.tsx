/**
 * Owner Admin Dashboard (/admin) hosting all 11 real-time content management tabs.
 * Protected against non-owner access in both UI and Firestore/Storage security rules.
 */
import { useEffect, useState } from 'react';
import { Link, Navigate } from 'react-router-dom';
import {
  Award,
  Briefcase,
  ExternalLink,
  FileText,
  FolderGit2,
  GraduationCap,
  Inbox,
  Link2,
  LogOut,
  Settings,
  Sparkles,
  User,
} from 'lucide-react';
import { useAuth } from '../hooks/useAuth';
import { useSiteContent } from '../hooks/useSiteContent';
import { Button } from '../components/ui/Button';
import { ProfileTab } from '../components/admin/ProfileTab';
import { ResumeTab } from '../components/admin/ResumeTab';
import { ProjectsTab } from '../components/admin/ProjectsTab';
import { ExperienceTab } from '../components/admin/ExperienceTab';
import { CertificationsTab } from '../components/admin/CertificationsTab';
import { SkillsTab } from '../components/admin/SkillsTab';
import { ServicesTab } from '../components/admin/ServicesTab';
import { EducationTab } from '../components/admin/EducationTab';
import { ContactLinksTab } from '../components/admin/ContactLinksTab';
import { MessagesTab } from '../components/admin/MessagesTab';
import { SettingsTab } from '../components/admin/SettingsTab';

type TabId =
  | 'profile'
  | 'resume'
  | 'projects'
  | 'experience'
  | 'certifications'
  | 'skills'
  | 'services'
  | 'education'
  | 'contact'
  | 'messages'
  | 'settings';

const TABS: Array<{ id: TabId; label: string; icon: typeof User }> = [
  { id: 'profile', label: 'Profile', icon: User },
  { id: 'resume', label: 'Resume', icon: FileText },
  { id: 'projects', label: 'Projects', icon: FolderGit2 },
  { id: 'experience', label: 'Experience', icon: Briefcase },
  { id: 'certifications', label: 'Certifications', icon: Award },
  { id: 'skills', label: 'Skills', icon: Sparkles },
  { id: 'services', label: 'Services', icon: Briefcase },
  { id: 'education', label: 'Education', icon: GraduationCap },
  { id: 'contact', label: 'Contact Links', icon: Link2 },
  { id: 'messages', label: 'Messages', icon: Inbox },
  { id: 'settings', label: 'SEO & Settings', icon: Settings },
];

export function AdminDashboardPage() {
  const { user, authReady, isOwner, signOut } = useAuth();
  const {
    data,
    isSeeded,
    messages,
    subscribeMessages,
    saveProfile,
    saveSettings,
    upsertSkillCategory,
    deleteSkillCategory,
    upsertProject,
    deleteProject,
    upsertAchievement,
    deleteAchievement,
    upsertCertification,
    deleteCertification,
    upsertEducation,
    deleteEducation,
    upsertService,
    deleteService,
    markMessageRead,
    deleteMessage,
    seedInitialContent,
  } = useSiteContent();
  const [activeTab, setActiveTab] = useState<TabId>('profile');

  useEffect(() => {
    subscribeMessages(Boolean(authReady && isOwner));
    return () => subscribeMessages(false);
  }, [authReady, isOwner, subscribeMessages]);

  if (!authReady) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#0A0A14] text-sm text-slate-400">
        Verifying access...
      </div>
    );
  }

  if (!user || !isOwner) {
    return <Navigate to="/admin/login" replace />;
  }

  const unreadCount = messages.filter((m) => !m.read).length;

  return (
    <div className="min-h-screen bg-[#0A0A14] text-slate-100">
      <header className="sticky top-0 z-40 border-b border-white/10 bg-[#0d0d1a]/90 backdrop-blur-lg">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
          <div className="min-w-0">
            <h1 className="truncate text-base font-bold text-white sm:text-lg">
              Portfolio Admin
            </h1>
            <p className="truncate text-xs text-slate-400">{user.email}</p>
          </div>
          <div className="flex shrink-0 items-center gap-2">
            <Link to="/">
              <Button variant="secondary" size="sm">
                <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                <span className="hidden sm:inline">View Site</span>
              </Button>
            </Link>
            <Button variant="ghost" size="sm" onClick={() => void signOut()}>
              <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
              <span className="hidden sm:inline">Sign Out</span>
            </Button>
          </div>
        </div>
      </header>

      <div className="mx-auto grid max-w-7xl grid-cols-1 gap-6 px-4 py-8 sm:px-6 lg:grid-cols-12 lg:px-8">
        {/* Sidebar tabs */}
        <nav aria-label="Admin sections" className="lg:col-span-3">
          <div className="flex gap-1.5 overflow-x-auto pb-2 lg:flex-col lg:overflow-visible lg:pb-0">
            {TABS.map((tab) => {
              const Icon = tab.icon;
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`inline-flex min-h-[42px] shrink-0 cursor-pointer items-center justify-between gap-2.5 whitespace-nowrap rounded-xl px-3.5 text-sm font-medium transition ${
                    active
                      ? 'bg-[var(--accent-soft)] text-[var(--accent)] border border-[var(--accent)]/35'
                      : 'border border-transparent text-slate-300 hover:bg-white/5 hover:text-white'
                  }`}
                >
                  <span className="flex items-center gap-2.5">
                    <Icon className="h-4 w-4" aria-hidden="true" />
                    <span>{tab.label}</span>
                  </span>
                  {tab.id === 'messages' && unreadCount > 0 && (
                    <span className="rounded-md bg-[var(--accent)] px-1.5 py-0.5 text-[11px] font-bold text-slate-950 tabular-nums">
                      {unreadCount}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </nav>

        {/* Active tab content */}
        <main className="lg:col-span-9">
          {activeTab === 'profile' && <ProfileTab profile={data.profile} onSave={saveProfile} />}
          {activeTab === 'resume' && <ResumeTab profile={data.profile} onSave={saveProfile} />}
          {activeTab === 'projects' && (
            <ProjectsTab
              projects={data.projects}
              onUpsert={upsertProject}
              onDelete={deleteProject}
            />
          )}
          {activeTab === 'experience' && (
            <ExperienceTab
              achievements={data.achievements}
              onUpsert={upsertAchievement}
              onDelete={deleteAchievement}
            />
          )}
          {activeTab === 'certifications' && (
            <CertificationsTab
              certifications={data.certifications}
              onUpsert={upsertCertification}
              onDelete={deleteCertification}
            />
          )}
          {activeTab === 'skills' && (
            <SkillsTab
              skills={data.skills}
              onUpsert={upsertSkillCategory}
              onDelete={deleteSkillCategory}
            />
          )}
          {activeTab === 'services' && (
            <ServicesTab
              services={data.services}
              onUpsert={upsertService}
              onDelete={deleteService}
            />
          )}
          {activeTab === 'education' && (
            <EducationTab
              education={data.education}
              onUpsert={upsertEducation}
              onDelete={deleteEducation}
            />
          )}
          {activeTab === 'contact' && <ContactLinksTab profile={data.profile} onSave={saveProfile} />}
          {activeTab === 'messages' && (
            <MessagesTab
              messages={messages}
              onToggleRead={markMessageRead}
              onDelete={deleteMessage}
            />
          )}
          {activeTab === 'settings' && (
            <SettingsTab
              settings={data.settings}
              isSeeded={isSeeded}
              onSave={saveSettings}
              onSeedDatabase={seedInitialContent}
            />
          )}
        </main>
      </div>
    </div>
  );
}
