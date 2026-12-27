/**
 * Contact section (#contact) with zod + react-hook-form validation, honeypot
 * anti-spam trap, rate limiting, Firestore messages submission, toast feedback,
 * and contact cards (phone shown only when enabled in admin).
 */
import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { motion } from 'framer-motion';
import { ExternalLink, Loader2, Mail, MapPin, Phone, Send } from 'lucide-react';
import { useReducedMotion } from '../../hooks/useReducedMotion';
import { useToast } from '../../hooks/useToast';
import { isBotSubmission, isRateLimited, safeHref } from '../../lib/portfolioMath';
import { contactFormSchema, type ContactFormValues } from '../../lib/validation';
import type { ProfileData, ServiceItem } from '../../types/portfolio';
import { Button } from '../ui/Button';
import { Card } from '../ui/Card';

const RATE_LIMIT_KEY = 'af_contact_last_sent';

interface ContactSectionProps {
  profile: ProfileData;
  services: ServiceItem[];
  preselectedService: string;
  onSubmitMessage: (payload: {
    name: string;
    email: string;
    service: string;
    budget?: string;
    message: string;
  }) => Promise<void>;
}

export function ContactSection({
  profile,
  services,
  preselectedService,
  onSubmitMessage,
}: ContactSectionProps) {
  const prefersReduced = useReducedMotion();
  const { showToast } = useToast();
  const [submitting, setSubmitting] = useState(false);

  const defaultService = preselectedService || services[0]?.title || 'General Inquiry';

  const {
    register,
    handleSubmit,
    reset,
    setValue,
    formState: { errors },
  } = useForm<ContactFormValues>({
    resolver: zodResolver(contactFormSchema),
    defaultValues: {
      name: '',
      email: '',
      service: defaultService,
      budget: '',
      message: '',
      website: '',
    },
  });

  useEffect(() => {
    if (preselectedService) {
      setValue('service', preselectedService, { shouldValidate: true });
    }
  }, [preselectedService, setValue]);

  const onSubmit = async (values: ContactFormValues) => {
    // Honeypot silently blocks automated spam bots
    if (isBotSubmission(values.website)) {
      reset({ name: '', email: '', service: defaultService, budget: '', message: '', website: '' });
      showToast('Message received', 'success', 'Thank you for reaching out.');
      return;
    }

    const lastSentRaw = window.localStorage.getItem(RATE_LIMIT_KEY);
    const lastSent = lastSentRaw ? Number(lastSentRaw) : null;
    if (isRateLimited(lastSent)) {
      showToast('Please wait a moment', 'error', 'You can send another message in under a minute.');
      return;
    }

    setSubmitting(true);
    try {
      await onSubmitMessage({
        name: values.name,
        email: values.email,
        service: values.service,
        budget: values.budget,
        message: values.message,
      });
      window.localStorage.setItem(RATE_LIMIT_KEY, String(Date.now()));
      reset({ name: '', email: '', service: defaultService, budget: '', message: '', website: '' });
      showToast(
        'Message sent successfully',
        'success',
        'Thank you for getting in touch. I will reply soon.',
      );
    } catch {
      showToast(
        'Could not send message',
        'error',
        'Please try again or reach out directly via email.',
      );
    } finally {
      setSubmitting(false);
    }
  };

  const linkedinHref = safeHref(profile.linkedin);
  const githubHref = safeHref(profile.github);

  return (
    <section id="contact" aria-labelledby="contact-heading" className="relative py-20 sm:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={prefersReduced ? false : { opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.45 }}
          className="mb-12 max-w-2xl"
        >
          <p className="text-xs font-medium tracking-wider text-[var(--accent)]">Contact</p>
          <h2
            id="contact-heading"
            className="mt-2 text-[clamp(1.85rem,3.4vw,2.75rem)] leading-tight font-bold text-white"
          >
            Let&apos;s build something <span className="text-gradient-accent">meaningful</span>
          </h2>
        </motion.div>

        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
          {/* Contact info cards */}
          <div className="space-y-4 lg:col-span-5">
            <Card className="flex items-start gap-4">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[var(--accent-soft)] text-[var(--accent)]">
                <Mail className="h-5 w-5" aria-hidden="true" />
              </div>
              <div className="min-w-0">
                <p className="text-xs text-slate-400">Email</p>
                <a
                  href={`mailto:${profile.email}`}
                  className="mt-1 block break-all text-base font-medium text-white transition hover:text-[var(--accent)]"
                >
                  {profile.email}
                </a>
              </div>
            </Card>

            <Card className="flex items-start gap-4">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[var(--accent-soft)] text-[var(--accent)]">
                <MapPin className="h-5 w-5" aria-hidden="true" />
              </div>
              <div>
                <p className="text-xs text-slate-400">Location</p>
                <p className="mt-1 text-base font-medium text-white">{profile.location}</p>
              </div>
            </Card>

            {profile.showPhone && profile.phone && (
              <Card className="flex items-start gap-4">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[var(--accent-soft)] text-[var(--accent)]">
                  <Phone className="h-5 w-5" aria-hidden="true" />
                </div>
                <div>
                  <p className="text-xs text-slate-400">Phone</p>
                  <a
                    href={`tel:${profile.phone.replace(/[^\d+]/g, '')}`}
                    className="mt-1 block text-base font-medium text-white tabular-nums transition hover:text-[var(--accent)]"
                  >
                    {profile.phone}
                  </a>
                </div>
              </Card>
            )}

            {(linkedinHref || githubHref || profile.socialLinks.length > 0) && (
              <Card>
                <p className="text-xs text-slate-400">Social Profiles</p>
                <div className="mt-3 flex flex-wrap gap-2.5">
                  {linkedinHref && (
                    <a
                      href={linkedinHref}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-white/15 bg-white/5 px-4 text-xs font-medium text-slate-100 transition hover:border-[var(--accent)]"
                    >
                      <span>LinkedIn</span>
                      <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                    </a>
                  )}
                  {githubHref && (
                    <a
                      href={githubHref}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-white/15 bg-white/5 px-4 text-xs font-medium text-slate-100 transition hover:border-[var(--accent)]"
                    >
                      <span>GitHub</span>
                      <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                    </a>
                  )}
                  {profile.socialLinks.map((link) => {
                    const href = safeHref(link.url);
                    if (!href) return null;
                    return (
                      <a
                        key={link.id}
                        href={href}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-white/15 bg-white/5 px-4 text-xs font-medium text-slate-100 transition hover:border-[var(--accent)]"
                      >
                        <span>{link.label}</span>
                        <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                      </a>
                    );
                  })}
                </div>
              </Card>
            )}
          </div>

          {/* Contact form */}
          <div className="lg:col-span-7">
            <Card padding="lg">
              <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-5">
                {/* Honeypot anti-spam trap */}
                <div className="sr-only" aria-hidden="true">
                  <label htmlFor="contact-website">Leave this field empty</label>
                  <input
                    id="contact-website"
                    type="text"
                    tabIndex={-1}
                    autoComplete="off"
                    {...register('website')}
                  />
                </div>

                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                  <div>
                    <label htmlFor="contact-name" className="block text-sm font-medium text-slate-200">
                      Name <span className="text-rose-400">*</span>
                    </label>
                    <input
                      id="contact-name"
                      type="text"
                      autoComplete="name"
                      placeholder="Your full name"
                      {...register('name')}
                      className="mt-1.5 min-h-[46px] w-full rounded-xl border border-white/15 bg-white/[0.04] px-4 text-sm text-white placeholder-slate-500 transition focus:border-[var(--accent)] focus:outline-none"
                    />
                    {errors.name && (
                      <p role="alert" className="mt-1.5 text-xs text-rose-300">
                        {errors.name.message}
                      </p>
                    )}
                  </div>

                  <div>
                    <label htmlFor="contact-email" className="block text-sm font-medium text-slate-200">
                      Email <span className="text-rose-400">*</span>
                    </label>
                    <input
                      id="contact-email"
                      type="email"
                      autoComplete="email"
                      placeholder="you@example.com"
                      {...register('email')}
                      className="mt-1.5 min-h-[46px] w-full rounded-xl border border-white/15 bg-white/[0.04] px-4 text-sm text-white placeholder-slate-500 transition focus:border-[var(--accent)] focus:outline-none"
                    />
                    {errors.email && (
                      <p role="alert" className="mt-1.5 text-xs text-rose-300">
                        {errors.email.message}
                      </p>
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                  <div>
                    <label htmlFor="contact-service" className="block text-sm font-medium text-slate-200">
                      Service / Topic <span className="text-rose-400">*</span>
                    </label>
                    <select
                      id="contact-service"
                      {...register('service')}
                      className="mt-1.5 min-h-[46px] w-full rounded-xl border border-white/15 bg-[#121226] px-4 text-sm text-white transition focus:border-[var(--accent)] focus:outline-none"
                    >
                      {services.map((s) => (
                        <option key={s.id} value={s.title}>
                          {s.title}
                        </option>
                      ))}
                      <option value="Entry-Level Opportunity">Entry-Level Opportunity</option>
                      <option value="General Inquiry">General Inquiry</option>
                    </select>
                    {errors.service && (
                      <p role="alert" className="mt-1.5 text-xs text-rose-300">
                        {errors.service.message}
                      </p>
                    )}
                  </div>

                  <div>
                    <label htmlFor="contact-budget" className="block text-sm font-medium text-slate-200">
                      Budget <span className="text-xs text-slate-400">(optional)</span>
                    </label>
                    <input
                      id="contact-budget"
                      type="text"
                      placeholder="e.g. Flexible or project scope"
                      {...register('budget')}
                      className="mt-1.5 min-h-[46px] w-full rounded-xl border border-white/15 bg-white/[0.04] px-4 text-sm text-white placeholder-slate-500 transition focus:border-[var(--accent)] focus:outline-none"
                    />
                    {errors.budget && (
                      <p role="alert" className="mt-1.5 text-xs text-rose-300">
                        {errors.budget.message}
                      </p>
                    )}
                  </div>
                </div>

                <div>
                  <label htmlFor="contact-message" className="block text-sm font-medium text-slate-200">
                    Message <span className="text-rose-400">*</span>
                  </label>
                  <textarea
                    id="contact-message"
                    rows={5}
                    placeholder="Share details about your project, role, or timeline..."
                    {...register('message')}
                    className="mt-1.5 w-full rounded-xl border border-white/15 bg-white/[0.04] px-4 py-3 text-sm text-white placeholder-slate-500 transition focus:border-[var(--accent)] focus:outline-none"
                  />
                  {errors.message && (
                    <p role="alert" className="mt-1.5 text-xs text-rose-300">
                      {errors.message.message}
                    </p>
                  )}
                </div>

                <Button type="submit" variant="primary" size="lg" disabled={submitting} className="w-full sm:w-auto">
                  {submitting ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                      <span>Sending...</span>
                    </>
                  ) : (
                    <>
                      <Send className="h-4 w-4" aria-hidden="true" />
                      <span>Send Message</span>
                    </>
                  )}
                </Button>
              </form>
            </Card>
          </div>
        </div>
      </div>
    </section>
  );
}
