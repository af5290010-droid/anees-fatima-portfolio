/**
 * Services section (#services) displaying the four exact service offerings,
 * deliverables, optional pricing (hidden when empty), and Request button that
 * scrolls to Contact with that service pre-selected.
 */
import { motion } from 'framer-motion';
import { ArrowRight, Check } from 'lucide-react';
import { useReducedMotion } from '../../hooks/useReducedMotion';
import type { ServiceItem } from '../../types/portfolio';
import { Button } from '../ui/Button';
import { Card } from '../ui/Card';
import { SkillIcon } from '../ui/SkillIcon';

interface ServicesSectionProps {
  services: ServiceItem[];
  onRequestService: (serviceTitle: string) => void;
}

export function ServicesSection({ services, onRequestService }: ServicesSectionProps) {
  const prefersReduced = useReducedMotion();

  return (
    <section id="services" aria-labelledby="services-heading" className="relative py-20 sm:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={prefersReduced ? false : { opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.45 }}
          className="mb-12 max-w-2xl"
        >
          <p className="text-xs font-medium tracking-wider text-[var(--accent)]">Services</p>
          <h2
            id="services-heading"
            className="mt-2 text-[clamp(1.85rem,3.4vw,2.75rem)] leading-tight font-bold text-white"
          >
            Services I <span className="text-gradient-accent">offer</span>
          </h2>
        </motion.div>

        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          {services.map((service, idx) => {
            const hasPrice = Boolean(service.startingPrice && service.startingPrice.trim() !== '');
            return (
              <motion.div
                key={service.id}
                initial={prefersReduced ? false : { opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.15 }}
                transition={{ duration: 0.4, delay: idx * 0.06 }}
              >
                <Card padding="lg" className="flex h-full flex-col">
                  <div className="flex h-12 w-12 items-center justify-center rounded-xl border border-white/10 bg-[var(--accent-soft)] text-[var(--accent)]">
                    <SkillIcon iconKey={service.iconKey} className="h-6 w-6" />
                  </div>

                  <h3 className="mt-5 text-xl font-bold text-white">{service.title}</h3>
                  <p className="mt-2.5 text-[15px] leading-[1.7] text-slate-300">
                    {service.description}
                  </p>

                  <ul className="mt-5 flex-1 space-y-2.5 text-sm text-slate-300">
                    {service.deliverables.map((item) => (
                      <li key={item} className="flex items-start gap-2.5">
                        <Check
                          className="mt-0.5 h-4 w-4 shrink-0 text-[var(--accent)]"
                          aria-hidden="true"
                        />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>

                  <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-white/10 pt-5">
                    {hasPrice ? (
                      <p className="text-sm font-medium text-slate-200 tabular-nums">
                        Starting from{' '}
                        <span className="font-semibold text-[var(--accent)]">
                          {service.startingPrice}
                        </span>
                      </p>
                    ) : (
                      <span className="text-xs text-slate-400">Custom quote on request</span>
                    )}

                    <Button
                      variant="secondary"
                      size="sm"
                      onClick={() => onRequestService(service.title)}
                    >
                      <span>Request This Service</span>
                      <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </Button>
                  </div>
                </Card>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
