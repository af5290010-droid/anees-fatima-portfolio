/**
 * Fast-feedback unit tests for portfolio calculations, upload validation,
 * spam protection, URL safety, and strict privacy compliance.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import { SEED_DATA } from '../data/seed';
import {
  collectProjectTags,
  computePortfolioStats,
  filterProjectsByTag,
  findPrivacyViolations,
  formatFileSize,
  generateUniqueFilename,
  hasValidExternalUrl,
  isBotSubmission,
  isRateLimited,
  isValidDocumentId,
  validateUploadFile,
} from './portfolioMath';

test('computePortfolioStats computes live counts strictly from data', () => {
  const stats = computePortfolioStats(
    SEED_DATA.projects,
    SEED_DATA.achievements,
    SEED_DATA.certifications,
    SEED_DATA.profile.educationStartYear,
    2026,
  );
  assert.equal(stats.liveProjects, 1);
  assert.equal(stats.hackathonsAndCompetitions, 2);
  assert.equal(stats.certificationsAndWorkshops, 4);
  assert.equal(stats.yearsOfStudy, 2);
});

test('hasValidExternalUrl blocks unsafe schemes and EDIT placeholders', () => {
  assert.equal(hasValidExternalUrl('https://ai-commander-nasa.vercel.app'), true);
  assert.equal(hasValidExternalUrl('javascript:alert(1)'), false);
  assert.equal(hasValidExternalUrl('data:text/html,<script>'), false);
  assert.equal(hasValidExternalUrl('[EDIT]'), false);
  assert.equal(hasValidExternalUrl(''), false);
});

test('validateUploadFile enforces allowed types and max byte limits', () => {
  assert.equal(
    validateUploadFile({ type: 'image/png', size: 1024 * 500, name: 'photo.png' }, 'image').valid,
    true,
  );
  assert.equal(
    validateUploadFile({ type: 'image/svg+xml', size: 1000, name: 'bad.svg' }, 'image').valid,
    false,
  );
  assert.equal(
    validateUploadFile({ type: 'image/jpeg', size: 6 * 1024 * 1024, name: 'huge.jpg' }, 'image').valid,
    false,
  );
  assert.equal(
    validateUploadFile({ type: 'application/pdf', size: 2 * 1024 * 1024, name: 'cv.pdf' }, 'pdf').valid,
    true,
  );
  assert.equal(
    validateUploadFile({ type: 'application/pdf', size: 11 * 1024 * 1024, name: 'huge.pdf' }, 'pdf').valid,
    false,
  );
  assert.equal(
    validateUploadFile({ type: 'text/plain', size: 100, name: 'note.txt' }, 'both').valid,
    false,
  );
});

test('formatFileSize renders readable KB and MB labels', () => {
  assert.equal(formatFileSize(0), '0 B');
  assert.equal(formatFileSize(512), '512 B');
  assert.equal(formatFileSize(2048), '2.0 KB');
  assert.equal(formatFileSize(1.5 * 1024 * 1024), '1.50 MB');
});

test('generateUniqueFilename strips unsafe characters and forces extension', () => {
  const name = generateUniqueFilename('My Resume (Final!).PDF', 'webp');
  assert.match(name, /^\d+-[a-z0-9]+-my-resume-final\.webp$/);
});

test('collectProjectTags excludes [EDIT] placeholders and filterProjectsByTag works', () => {
  const projects = [
    ...SEED_DATA.projects,
    {
      ...SEED_DATA.projects[0],
      id: 'php-portal',
      title: 'PHP Portal',
      technologies: ['PHP', 'SQL', 'CSS'],
      order: 2,
    },
  ];
  assert.deepEqual(collectProjectTags(projects), ['CSS', 'PHP', 'SQL']);
  assert.equal(filterProjectsByTag(projects, 'All').length, 2);
  assert.equal(filterProjectsByTag(projects, 'PHP').length, 1);
  assert.equal(filterProjectsByTag(projects, 'PHP')[0].id, 'php-portal');
});

test('spam guards detect honeypot bots and enforce cooldown window', () => {
  assert.equal(isBotSubmission(''), false);
  assert.equal(isBotSubmission('   '), false);
  assert.equal(isBotSubmission('https://spam.example'), true);
  assert.equal(isRateLimited(null, 100000), false);
  assert.equal(isRateLimited(90000, 100000), true);
  assert.equal(isRateLimited(10000, 100000), false);
});

test('isValidDocumentId mirrors Firestore security regex', () => {
  assert.equal(isValidDocumentId('ai-commander_1'), true);
  assert.equal(isValidDocumentId('bad/id'), false);
  assert.equal(isValidDocumentId(''), false);
});

test('STRICT PRIVACY: seed data contains zero forbidden personal details', () => {
  const serialized = JSON.stringify(SEED_DATA);
  const violations = findPrivacyViolations(serialized);
  assert.deepEqual(violations, []);
  assert.equal(SEED_DATA.profile.showPhone, false);
  assert.equal(SEED_DATA.profile.cvUrl, '');
});
