/**
 * Real-time Firestore portfolio content hook with deterministic seed fallback,
 * dynamic accent theme application, contact submission, and admin CRUD mutations.
 */
import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import {
  collection,
  deleteDoc,
  doc,
  limit,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  writeBatch,
} from 'firebase/firestore';
import { SEED_DATA } from '../data/seed';
import {
  db,
  handleFirestoreError,
  OperationType,
  testFirestoreConnection,
} from '../lib/firebase';
import { isValidAccent } from '../lib/theme';
import type {
  AccentTheme,
  AchievementItem,
  CertificationItem,
  ContactMessage,
  EducationItem,
  PortfolioData,
  ProfileData,
  ProjectItem,
  ServiceItem,
  SiteSettings,
  SkillCategory,
} from '../types/portfolio';

interface SiteContentContextValue {
  data: PortfolioData;
  loading: boolean;
  isSeeded: boolean;
  activeAccent: AccentTheme;
  setAccentPreview: (accent: AccentTheme) => void;
  messages: ContactMessage[];
  subscribeMessages: (enabled: boolean) => void;
  submitMessage: (payload: {
    name: string;
    email: string;
    service: string;
    budget?: string;
    message: string;
  }) => Promise<void>;
  saveProfile: (profile: Partial<ProfileData>) => Promise<void>;
  saveSettings: (settings: SiteSettings) => Promise<void>;
  upsertSkillCategory: (category: SkillCategory) => Promise<void>;
  deleteSkillCategory: (id: string) => Promise<void>;
  upsertProject: (project: ProjectItem) => Promise<void>;
  deleteProject: (id: string) => Promise<void>;
  upsertAchievement: (achievement: AchievementItem) => Promise<void>;
  deleteAchievement: (id: string) => Promise<void>;
  upsertCertification: (cert: CertificationItem) => Promise<void>;
  deleteCertification: (id: string) => Promise<void>;
  upsertEducation: (edu: EducationItem) => Promise<void>;
  deleteEducation: (id: string) => Promise<void>;
  upsertService: (service: ServiceItem) => Promise<void>;
  deleteService: (id: string) => Promise<void>;
  markMessageRead: (id: string, read: boolean) => Promise<void>;
  deleteMessage: (id: string) => Promise<void>;
  seedInitialContent: () => Promise<void>;
}

const SiteContentContext = createContext<SiteContentContextValue | null>(null);

const ACCENT_STORAGE_KEY = 'af_portfolio_accent';

function sortByOrder<T extends { order: number }>(items: T[]): T[] {
  return [...items].sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
}

export function SiteContentProvider({ children }: { children: React.ReactNode }) {
  const [data, setData] = useState<PortfolioData>(SEED_DATA);
  const [loading, setLoading] = useState(true);
  const [isSeeded, setIsSeeded] = useState(false);
  const [messages, setMessages] = useState<ContactMessage[]>([]);
  const [messagesEnabled, setMessagesEnabled] = useState(false);
  const [userAccentOverride, setUserAccentOverride] = useState<AccentTheme | null>(() => {
    if (typeof window === 'undefined') return null;
    const saved = window.localStorage.getItem(ACCENT_STORAGE_KEY);
    return saved && isValidAccent(saved) ? saved : null;
  });

  const activeAccent: AccentTheme =
    userAccentOverride ?? data.settings.defaultAccent ?? data.profile.defaultAccent ?? 'cyan';

  useEffect(() => {
    document.documentElement.setAttribute('data-accent', activeAccent);
  }, [activeAccent]);

  const setAccentPreview = useCallback((accent: AccentTheme) => {
    setUserAccentOverride(accent);
    try {
      window.localStorage.setItem(ACCENT_STORAGE_KEY, accent);
    } catch {
      // ignore storage quota errors
    }
  }, []);

  // Test Firestore connection once on boot
  useEffect(() => {
    void testFirestoreConnection();
  }, []);

  // Real-time listeners for public portfolio content (bounded queries, graceful seed fallback)
  useEffect(() => {
    const unsubs: Array<() => void> = [];
    let settledCount = 0;
    const markSettled = () => {
      settledCount += 1;
      if (settledCount >= 2) {
        setLoading(false);
      }
    };

    const handlePublicListenerError = (path: string) => (err: unknown) => {
      console.warn(`Firestore listener fallback on ${path}:`, err instanceof Error ? err.message : String(err));
      markSettled();
    };

    unsubs.push(
      onSnapshot(
        doc(db, 'profile', 'main'),
        (snap) => {
          if (snap.exists()) {
            setIsSeeded(true);
            const raw = snap.data() as Partial<ProfileData>;
            setData((prev) => ({
              ...prev,
              profile: { ...SEED_DATA.profile, ...raw },
            }));
          }
          markSettled();
        },
        handlePublicListenerError('profile/main'),
      ),
    );

    unsubs.push(
      onSnapshot(
        doc(db, 'settings', 'main'),
        (snap) => {
          if (snap.exists()) {
            const raw = snap.data() as Partial<SiteSettings>;
            setData((prev) => ({
              ...prev,
              settings: {
                ...SEED_DATA.settings,
                ...raw,
                sections: { ...SEED_DATA.settings.sections, ...(raw.sections ?? {}) },
              },
            }));
          }
          markSettled();
        },
        handlePublicListenerError('settings/main'),
      ),
    );

    unsubs.push(
      onSnapshot(
        query(collection(db, 'skills'), limit(20)),
        (snap) => {
          if (!snap.empty) {
            const items = snap.docs.map((d) => ({ ...(d.data() as SkillCategory), id: d.id }));
            setData((prev) => ({ ...prev, skills: sortByOrder(items) }));
          }
        },
        handlePublicListenerError('skills'),
      ),
    );

    unsubs.push(
      onSnapshot(
        query(collection(db, 'projects'), limit(50)),
        (snap) => {
          if (!snap.empty) {
            const items = snap.docs.map((d) => ({ ...(d.data() as ProjectItem), id: d.id }));
            setData((prev) => ({ ...prev, projects: sortByOrder(items) }));
          }
        },
        handlePublicListenerError('projects'),
      ),
    );

    unsubs.push(
      onSnapshot(
        query(collection(db, 'achievements'), limit(40)),
        (snap) => {
          if (!snap.empty) {
            const items = snap.docs.map((d) => ({ ...(d.data() as AchievementItem), id: d.id }));
            setData((prev) => ({ ...prev, achievements: sortByOrder(items) }));
          }
        },
        handlePublicListenerError('achievements'),
      ),
    );

    unsubs.push(
      onSnapshot(
        query(collection(db, 'certifications'), limit(40)),
        (snap) => {
          if (!snap.empty) {
            const items = snap.docs.map((d) => ({ ...(d.data() as CertificationItem), id: d.id }));
            setData((prev) => ({ ...prev, certifications: sortByOrder(items) }));
          }
        },
        handlePublicListenerError('certifications'),
      ),
    );

    unsubs.push(
      onSnapshot(
        query(collection(db, 'education'), limit(20)),
        (snap) => {
          if (!snap.empty) {
            const items = snap.docs.map((d) => ({ ...(d.data() as EducationItem), id: d.id }));
            setData((prev) => ({ ...prev, education: sortByOrder(items) }));
          }
        },
        handlePublicListenerError('education'),
      ),
    );

    unsubs.push(
      onSnapshot(
        query(collection(db, 'services'), limit(20)),
        (snap) => {
          if (!snap.empty) {
            const items = snap.docs.map((d) => ({ ...(d.data() as ServiceItem), id: d.id }));
            setData((prev) => ({ ...prev, services: sortByOrder(items) }));
          }
        },
        handlePublicListenerError('services'),
      ),
    );

    return () => {
      unsubs.forEach((u) => u());
    };
  }, []);

  // Messages listener (only attached when authenticated owner opens admin dashboard)
  useEffect(() => {
    if (!messagesEnabled) {
      setMessages([]);
      return;
    }
    const q = query(collection(db, 'messages'), limit(100));
    const unsubscribe = onSnapshot(
      q,
      (snap) => {
        const list = snap.docs.map((d) => {
          const raw = d.data() as Record<string, unknown>;
          const created = raw.createdAt as { toDate?: () => Date } | string | undefined;
          const iso =
            created && typeof created === 'object' && typeof created.toDate === 'function'
              ? created.toDate().toISOString()
              : typeof created === 'string'
                ? created
                : new Date().toISOString();
          return {
            id: d.id,
            name: String(raw.name ?? ''),
            email: String(raw.email ?? ''),
            service: String(raw.service ?? ''),
            budget: String(raw.budget ?? ''),
            message: String(raw.message ?? ''),
            read: Boolean(raw.read),
            createdAt: iso,
          };
        });
        list.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
        setMessages(list);
      },
      (err) => {
        handleFirestoreError(err, OperationType.LIST, 'messages');
      },
    );
    return unsubscribe;
  }, [messagesEnabled]);

  const subscribeMessages = useCallback((enabled: boolean) => {
    setMessagesEnabled(enabled);
  }, []);

  const submitMessage = useCallback(
    async (payload: {
      name: string;
      email: string;
      service: string;
      budget?: string;
      message: string;
    }) => {
      const id = `msg-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
      try {
        await setDoc(doc(db, 'messages', id), {
          name: payload.name.trim(),
          email: payload.email.trim(),
          service: payload.service.trim(),
          budget: (payload.budget ?? '').trim(),
          message: payload.message.trim(),
          read: false,
          createdAt: serverTimestamp(),
        });
      } catch (err) {
        handleFirestoreError(err, OperationType.CREATE, `messages/${id}`);
      }
    },
    [],
  );

  const saveProfile = useCallback(async (profile: Partial<ProfileData>) => {
    try {
      const merged = { ...data.profile, ...profile };
      await setDoc(doc(db, 'profile', 'main'), merged, { merge: true });
      setData((prev) => ({ ...prev, profile: merged }));
      if (profile.defaultAccent && isValidAccent(profile.defaultAccent)) {
        setUserAccentOverride(profile.defaultAccent);
      }
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, 'profile/main');
    }
  }, [data.profile]);

  const saveSettings = useCallback(async (settings: SiteSettings) => {
    try {
      await setDoc(doc(db, 'settings', 'main'), settings, { merge: true });
      setData((prev) => ({ ...prev, settings }));
      if (isValidAccent(settings.defaultAccent)) {
        setUserAccentOverride(settings.defaultAccent);
      }
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, 'settings/main');
    }
  }, []);

  const upsertSkillCategory = useCallback(async (category: SkillCategory) => {
    try {
      await setDoc(doc(db, 'skills', category.id), category);
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, `skills/${category.id}`);
    }
  }, []);

  const deleteSkillCategory = useCallback(async (id: string) => {
    try {
      await deleteDoc(doc(db, 'skills', id));
    } catch (err) {
      handleFirestoreError(err, OperationType.DELETE, `skills/${id}`);
    }
  }, []);

  const upsertProject = useCallback(async (project: ProjectItem) => {
    try {
      await setDoc(doc(db, 'projects', project.id), project);
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, `projects/${project.id}`);
    }
  }, []);

  const deleteProject = useCallback(async (id: string) => {
    try {
      await deleteDoc(doc(db, 'projects', id));
    } catch (err) {
      handleFirestoreError(err, OperationType.DELETE, `projects/${id}`);
    }
  }, []);

  const upsertAchievement = useCallback(async (achievement: AchievementItem) => {
    try {
      await setDoc(doc(db, 'achievements', achievement.id), achievement);
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, `achievements/${achievement.id}`);
    }
  }, []);

  const deleteAchievement = useCallback(async (id: string) => {
    try {
      await deleteDoc(doc(db, 'achievements', id));
    } catch (err) {
      handleFirestoreError(err, OperationType.DELETE, `achievements/${id}`);
    }
  }, []);

  const upsertCertification = useCallback(async (cert: CertificationItem) => {
    try {
      await setDoc(doc(db, 'certifications', cert.id), cert);
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, `certifications/${cert.id}`);
    }
  }, []);

  const deleteCertification = useCallback(async (id: string) => {
    try {
      await deleteDoc(doc(db, 'certifications', id));
    } catch (err) {
      handleFirestoreError(err, OperationType.DELETE, `certifications/${id}`);
    }
  }, []);

  const upsertEducation = useCallback(async (edu: EducationItem) => {
    try {
      await setDoc(doc(db, 'education', edu.id), edu);
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, `education/${edu.id}`);
    }
  }, []);

  const deleteEducation = useCallback(async (id: string) => {
    try {
      await deleteDoc(doc(db, 'education', id));
    } catch (err) {
      handleFirestoreError(err, OperationType.DELETE, `education/${id}`);
    }
  }, []);

  const upsertService = useCallback(async (service: ServiceItem) => {
    try {
      await setDoc(doc(db, 'services', service.id), service);
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, `services/${service.id}`);
    }
  }, []);

  const deleteService = useCallback(async (id: string) => {
    try {
      await deleteDoc(doc(db, 'services', id));
    } catch (err) {
      handleFirestoreError(err, OperationType.DELETE, `services/${id}`);
    }
  }, []);

  const markMessageRead = useCallback(async (id: string, read: boolean) => {
    try {
      await updateDoc(doc(db, 'messages', id), { read });
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `messages/${id}`);
    }
  }, []);

  const deleteMessage = useCallback(async (id: string) => {
    try {
      await deleteDoc(doc(db, 'messages', id));
    } catch (err) {
      handleFirestoreError(err, OperationType.DELETE, `messages/${id}`);
    }
  }, []);

  // Explicit owner action to populate Firestore with initial seed data once
  const seedInitialContent = useCallback(async () => {
    try {
      const batch = writeBatch(db);
      batch.set(doc(db, 'profile', 'main'), SEED_DATA.profile);
      batch.set(doc(db, 'settings', 'main'), SEED_DATA.settings);
      SEED_DATA.skills.forEach((s) => batch.set(doc(db, 'skills', s.id), s));
      SEED_DATA.projects.forEach((p) => batch.set(doc(db, 'projects', p.id), p));
      SEED_DATA.achievements.forEach((a) => batch.set(doc(db, 'achievements', a.id), a));
      SEED_DATA.certifications.forEach((c) => batch.set(doc(db, 'certifications', c.id), c));
      SEED_DATA.education.forEach((e) => batch.set(doc(db, 'education', e.id), e));
      SEED_DATA.services.forEach((s) => batch.set(doc(db, 'services', s.id), s));
      await batch.commit();
      setIsSeeded(true);
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, 'batch-seed');
    }
  }, []);

  const value = useMemo(
    () => ({
      data,
      loading,
      isSeeded,
      activeAccent,
      setAccentPreview,
      messages,
      subscribeMessages,
      submitMessage,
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
    }),
    [
      data,
      loading,
      isSeeded,
      activeAccent,
      setAccentPreview,
      messages,
      subscribeMessages,
      submitMessage,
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
    ],
  );

  return <SiteContentContext.Provider value={value}>{children}</SiteContentContext.Provider>;
}

export function useSiteContent(): SiteContentContextValue {
  const ctx = useContext(SiteContentContext);
  if (!ctx) throw new Error('useSiteContent must be used within SiteContentProvider');
  return ctx;
}
