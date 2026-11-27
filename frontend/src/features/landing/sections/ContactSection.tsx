import { useEffect, useState } from 'react';
import { Check, Clock, Copy, Mail } from 'lucide-react';
import { SECTION_IDS } from '@/constants/routes';
import { LANDING_CONTACT_CONTENT } from '@/features/landing/data/landingContent';

export function ContactSection() {
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!copied) {
      return;
    }
    const timerId = window.setTimeout(() => setCopied(false), 2000);
    return () => window.clearTimeout(timerId);
  }, [copied]);

  const handleCopyEmail = async () => {
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(LANDING_CONTACT_CONTENT.email);
      }
      setCopied(true);
    } catch {
      setCopied(true);
    }
  };

  return (
    <section
      id={SECTION_IDS.CONTACT}
      aria-labelledby="contact-desk-heading"
      className="w-full max-w-7xl mx-auto px-gutter-sm sm:px-gutter-lg pb-space-xl pt-4 scroll-mt-20"
    >
      <div className="rounded-2xl bg-surface-container-low border border-outline-variant/60 p-6 sm:p-8 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="max-w-xl">
          <span className="inline-flex items-center px-3 py-1 rounded-full bg-primary-fixed text-primary font-label-md text-label-md mb-3">
            {LANDING_CONTACT_CONTENT.badge}
          </span>
          <h2
            id="contact-desk-heading"
            className="font-headline-md text-headline-sm sm:text-headline-md text-on-surface font-semibold"
          >
            {LANDING_CONTACT_CONTENT.heading}
          </h2>
          <p className="font-body-md text-body-md text-tertiary mt-1.5">
            {LANDING_CONTACT_CONTENT.description}
          </p>
        </div>

        <div className="flex flex-col sm:flex-row md:flex-col lg:flex-row items-stretch sm:items-center gap-3 shrink-0">
          <div className="flex items-center gap-2.5 px-4 py-3 rounded-xl bg-surface-container-lowest shadow-xs">
            <Mail className="w-4 h-4 text-primary shrink-0" aria-hidden="true" />
            <span className="font-label-lg text-label-lg text-on-surface">
              {LANDING_CONTACT_CONTENT.email}
            </span>
            <button
              type="button"
              onClick={handleCopyEmail}
              aria-label="Copy support email address"
              className="ml-1 p-1.5 rounded-lg text-on-surface-variant hover:text-primary hover:bg-surface-container-low transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-container"
            >
              {copied ? (
                <Check className="w-4 h-4 text-success" aria-hidden="true" />
              ) : (
                <Copy className="w-4 h-4" aria-hidden="true" />
              )}
            </button>
          </div>

          <div className="flex items-center gap-2 px-4 py-3 rounded-xl bg-surface-container-lowest shadow-xs text-on-surface-variant font-body-sm text-body-sm">
            <Clock className="w-4 h-4 text-primary-container shrink-0" aria-hidden="true" />
            <span>{LANDING_CONTACT_CONTENT.hours}</span>
          </div>
        </div>
      </div>
    </section>
  );
}
