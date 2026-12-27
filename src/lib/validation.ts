/**
 * Zod validation schemas for the contact form and admin content editors.
 * Length limits mirror firebase-blueprint.json and firestore.rules.
 */
import { z } from 'zod';

export const contactFormSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, 'Please enter your name (at least 2 characters).')
    .max(100, 'Name must be 100 characters or fewer.'),
  email: z
    .string()
    .trim()
    .email('Please enter a valid email address.')
    .max(160, 'Email must be 160 characters or fewer.'),
  service: z
    .string()
    .trim()
    .min(1, 'Please select a service or inquiry topic.')
    .max(120, 'Service name is too long.'),
  budget: z
    .string()
    .trim()
    .max(80, 'Budget note must be 80 characters or fewer.'),
  message: z
    .string()
    .trim()
    .min(10, 'Please include a short message (at least 10 characters).')
    .max(2000, 'Message must be 2000 characters or fewer.'),
  website: z.string().max(200), // Honeypot field
});

export type ContactFormValues = z.infer<typeof contactFormSchema>;

export const adminLoginSchema = z.object({
  email: z.string().trim().email('Enter a valid email address.'),
  password: z.string().min(6, 'Password must be at least 6 characters.'),
});

export type AdminLoginValues = z.infer<typeof adminLoginSchema>;

const optionalUrlSchema = z
  .string()
  .trim()
  .max(500, 'URL must be 500 characters or fewer.')
  .refine(
    (val) => !val || val === '[EDIT]' || /^https?:\/\//i.test(val),
    'URL must start with http:// or https://',
  );

export const projectSchema = z.object({
  title: z.string().trim().min(2, 'Title is required.').max(120),
  context: z.string().trim().max(200),
  description: z.string().trim().min(5, 'Description is required.').max(1200),
  technologiesText: z.string().trim().max(400),
  liveUrl: optionalUrlSchema,
  githubUrl: optionalUrlSchema,
  presentationUrl: optionalUrlSchema,
  featured: z.boolean(),
});

export type ProjectFormValues = z.infer<typeof projectSchema>;

export const achievementSchema = z.object({
  type: z.enum(['Hackathon', 'Competition', 'Workshop', 'Award', 'Experience']),
  title: z.string().trim().min(2, 'Title is required.').max(160),
  organization: z.string().trim().max(160),
  date: z.string().trim().min(1, 'Date or [EDIT] is required.').max(80),
  description: z.string().trim().min(5, 'Description is required.').max(800),
  badgeText: z.string().trim().max(60),
  linkedProjectId: z.string().trim().max(128),
});

export type AchievementFormValues = z.infer<typeof achievementSchema>;

export const certificationSchema = z.object({
  title: z.string().trim().min(2, 'Title is required.').max(160),
  issuer: z.string().trim().min(1, 'Issuer or [EDIT] is required.').max(160),
  date: z.string().trim().min(1, 'Date or [EDIT] is required.').max(80),
  description: z.string().trim().max(800),
});

export type CertificationFormValues = z.infer<typeof certificationSchema>;

export const educationSchema = z.object({
  degree: z.string().trim().min(2, 'Degree is required.').max(160),
  institution: z.string().trim().min(2, 'Institution is required.').max(200),
  period: z.string().trim().min(2, 'Period is required.').max(80),
  startYear: z.number().int().min(1990).max(2040),
  endYear: z.number().int().min(1990).max(2050),
  focus: z.string().trim().max(300),
  grade: z.string().trim().max(60),
  marks: z.string().trim().max(80),
  board: z.string().trim().max(200),
  coreSubjects: z.string().trim().max(200),
  highlights: z.string().trim().max(400),
  gpa: z.string().trim().max(40),
});

export type EducationFormValues = z.infer<typeof educationSchema>;

export const serviceSchema = z.object({
  title: z.string().trim().min(2, 'Title is required.').max(120),
  description: z.string().trim().min(5, 'Description is required.').max(600),
  deliverablesText: z.string().trim().min(3, 'List at least one deliverable.').max(800),
  startingPrice: z.string().trim().max(80),
  iconKey: z.string().trim().max(40),
});

export type ServiceFormValues = z.infer<typeof serviceSchema>;
