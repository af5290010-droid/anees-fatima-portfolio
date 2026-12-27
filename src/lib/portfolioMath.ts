/**
 * Pure portfolio calculation, sanitization, upload validation, and spam guard helpers.
 * Kept DOM-free so they can be unit-tested directly via node:test.
 */
import type {
  AchievementItem,
  CertificationItem,
  PortfolioStats,
  ProjectItem,
} from '../types/portfolio';

export const MAX_IMAGE_BYTES = 5 * 1024 * 1024; // 5 MB
export const MAX_PDF_BYTES = 10 * 1024 * 1024; // 10 MB
export const ALLOWED_IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp'] as const;
export const ALLOWED_PDF_TYPES = ['application/pdf'] as const;
export const CONTACT_RATE_LIMIT_MS = 60 * 1000; // 1 submission per minute

/**
 * Compute dynamic About section stat counters directly from portfolio data.
 */
export function computePortfolioStats(
  projects: ProjectItem[],
  achievements: AchievementItem[],
  certifications: CertificationItem[],
  educationStartYear: number,
  currentYear: number = new Date().getFullYear(),
): PortfolioStats {
  const liveProjects = projects.filter((p) => hasValidExternalUrl(p.liveUrl)).length;
  const hackathonsAndCompetitions = achievements.filter(
    (a) => a.type === 'Hackathon' || a.type === 'Competition',
  ).length;
  const certificationsAndWorkshops = certifications.length;
  const yearsOfStudy = Math.max(1, currentYear - educationStartYear);

  return {
    liveProjects,
    hackathonsAndCompetitions,
    certificationsAndWorkshops,
    yearsOfStudy,
  };
}

/**
 * Verify a URL uses http/https and is not a placeholder like [EDIT].
 */
export function hasValidExternalUrl(url: string | undefined | null): boolean {
  if (!url) return false;
  const trimmed = url.trim();
  if (!trimmed || trimmed.includes('[EDIT]')) return false;
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

/**
 * Return a safe href for rendering or empty string if unsafe/placeholder.
 */
export function safeHref(url: string | undefined | null): string {
  return hasValidExternalUrl(url) ? (url as string).trim() : '';
}

/**
 * Check if a string is an unfilled EDIT placeholder.
 */
export function isEditPlaceholder(value: string | undefined | null): boolean {
  if (!value) return true;
  return value.trim() === '' || /\[EDIT/i.test(value);
}

/**
 * Format bytes into a readable string (e.g. "245 KB", "1.4 MB").
 */
export function formatFileSize(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes <= 0) return '0 B';
  if (bytes < 1024) return `${bytes} B`;
  const kb = bytes / 1024;
  if (kb < 1024) return `${kb.toFixed(kb < 10 ? 1 : 0)} KB`;
  const mb = kb / 1024;
  return `${mb.toFixed(2)} MB`;
}

export interface FileValidationResult {
  valid: boolean;
  kind?: 'image' | 'pdf';
  error?: string;
}

/**
 * Validate upload MIME type and byte size before starting upload.
 */
export function validateUploadFile(
  file: { type: string; size: number; name: string },
  accept: 'image' | 'pdf' | 'both',
): FileValidationResult {
  const isImage = (ALLOWED_IMAGE_TYPES as readonly string[]).includes(file.type);
  const isPdf = (ALLOWED_PDF_TYPES as readonly string[]).includes(file.type);

  if (accept === 'image' && !isImage) {
    return { valid: false, error: 'Only JPG, PNG, or WebP images are allowed.' };
  }
  if (accept === 'pdf' && !isPdf) {
    return { valid: false, error: 'Only PDF files are allowed.' };
  }
  if (accept === 'both' && !isImage && !isPdf) {
    return { valid: false, error: 'Only JPG, PNG, WebP images or PDF files are allowed.' };
  }

  if (isImage && file.size > MAX_IMAGE_BYTES) {
    return { valid: false, error: 'Image must be 5 MB or smaller.' };
  }
  if (isPdf && file.size > MAX_PDF_BYTES) {
    return { valid: false, error: 'PDF must be 10 MB or smaller.' };
  }
  if (file.size <= 0) {
    return { valid: false, error: 'Selected file is empty.' };
  }

  return { valid: true, kind: isImage ? 'image' : 'pdf' };
}

/**
 * Generate a safe unique storage filename with timestamp and random suffix.
 */
export function generateUniqueFilename(originalName: string, forceExtension?: string): string {
  const cleanBase = originalName
    .replace(/\.[^/.]+$/, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 40) || 'file';
  const extMatch = originalName.match(/\.([a-zA-Z0-9]+)$/);
  const ext = (forceExtension ?? extMatch?.[1] ?? 'bin').toLowerCase().replace(/[^a-z0-9]/g, '');
  const random = Math.random().toString(36).slice(2, 10);
  return `${Date.now()}-${random}-${cleanBase}.${ext}`;
}

/**
 * Collect unique displayable project technology tags (skipping [EDIT] placeholders).
 */
export function collectProjectTags(projects: ProjectItem[]): string[] {
  const set = new Set<string>();
  for (const project of projects) {
    for (const tag of project.technologies) {
      const trimmed = tag.trim();
      if (trimmed && !isEditPlaceholder(trimmed)) {
        set.add(trimmed);
      }
    }
  }
  return Array.from(set).sort((a, b) => a.localeCompare(b));
}

/**
 * Filter projects by selected tag ("All" returns all projects sorted by order).
 */
export function filterProjectsByTag(projects: ProjectItem[], tag: string): ProjectItem[] {
  const sorted = [...projects].sort((a, b) => a.order - b.order);
  if (!tag || tag === 'All') return sorted;
  return sorted.filter((p) => p.technologies.some((t) => t.trim() === tag));
}

/**
 * Client-side spam rate limit check using last submission timestamp.
 */
export function isRateLimited(lastSentTimestamp: number | null, now: number = Date.now()): boolean {
  if (!lastSentTimestamp) return false;
  return now - lastSentTimestamp < CONTACT_RATE_LIMIT_MS;
}

/**
 * Honeypot bot detection: hidden field must remain completely empty.
 */
export function isBotSubmission(honeypotValue: string | undefined | null): boolean {
  return Boolean(honeypotValue && honeypotValue.trim().length > 0);
}

/**
 * Validate Firestore document IDs matching the security rule regex.
 */
export function isValidDocumentId(id: string): boolean {
  return typeof id === 'string' && id.length > 0 && id.length <= 128 && /^[a-zA-Z0-9_-]+$/.test(id);
}

/**
 * Build a URL-safe slug ID from a human-readable title.
 */
export function slugifyId(input: string, fallback = 'item'): string {
  const slug = input
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 64);
  return slug || `${fallback}-${Date.now()}`;
}

/**
 * Detect disallowed private personal terms anywhere in serialized data.
 * Used in unit tests to guarantee strict privacy compliance.
 */
export function findPrivacyViolations(text: string): string[] {
  const patterns: Array<{ label: string; regex: RegExp }> = [
    { label: 'parent field', regex: /father'?s?\s+name/i },
    { label: 'birth date field', regex: /date\s+of\s+birth/i },
    { label: 'marital field', regex: /marital\s+status/i },
    { label: 'declaration block', regex: /hereby\s+declare|\bdeclaration\b/i },
  ];
  return patterns.filter((p) => p.regex.test(text)).map((p) => p.label);
}
