'use client';

import Link from 'next/link';
import { Building2, ExternalLink } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/Card';
import { useI18n } from '@/i18n/hook';
import {
  CONTACT_EMAIL,
  CONTACT_FALLBACK_URL,
  hasEmailContact,
  hasMailingAddress,
  LEGAL_ENTITY_NAME,
  LEGAL_MAILING_ADDRESS,
  REPO_URL,
  SITE_URL,
} from '@/lib/site';

interface OperatorDetailsCardProps {
  /** Current legal page route to omit/highlight in the related-policies bar. */
  currentPath?: '/privacy' | '/terms' | '/cookies' | '/refund' | '/about';
  id?: string;
}

const POLICY_LINKS = [
  { href: '/privacy', key: 'legal.privacyTitle' },
  { href: '/terms', key: 'legal.termsTitle' },
  { href: '/cookies', key: 'legal.cookiesTitle' },
  { href: '/refund', key: 'legal.refundTitle' },
] as const;

export function OperatorDetailsCard({ currentPath, id }: OperatorDetailsCardProps) {
  const { t } = useI18n();
  const headingId = id ? `${id}-heading` : 'operator-details-heading';

  return (
    <Card id={id} aria-labelledby={headingId}>
      <CardContent className="py-5 space-y-4">
        <h2 id={headingId} className="font-heading text-base font-bold text-[var(--color-text-primary)] flex items-center gap-2">
          <Building2 className="h-4 w-4 text-[var(--color-accent-primary)] shrink-0" aria-hidden="true" />
          {t('legal.operator.title')}
        </h2>

        <dl className="grid gap-3 text-sm sm:grid-cols-2">
          <div>
            <dt className="text-xs font-heading font-semibold uppercase tracking-wide text-[var(--color-text-muted)]">
              {t('legal.operator.nameLabel')}
            </dt>
            <dd className="mt-0.5 text-[var(--color-text-primary)] font-medium">{LEGAL_ENTITY_NAME}</dd>
          </div>

          <div>
            <dt className="text-xs font-heading font-semibold uppercase tracking-wide text-[var(--color-text-muted)]">
              {t('legal.operator.areaLabel')}
            </dt>
            <dd className="mt-0.5 text-[var(--color-text-secondary)]">{t('legal.operator.areaValue')}</dd>
          </div>

          <div className="sm:col-span-2">
            <dt className="text-xs font-heading font-semibold uppercase tracking-wide text-[var(--color-text-muted)]">
              {t('legal.operator.statusLabel')}
            </dt>
            <dd className="mt-0.5 text-[var(--color-text-secondary)]">{t('legal.operator.statusValue')}</dd>
          </div>

          <div>
            <dt className="text-xs font-heading font-semibold uppercase tracking-wide text-[var(--color-text-muted)]">
              {t('legal.operator.websiteLabel')}
            </dt>
            <dd className="mt-0.5">
              <a href={SITE_URL} className="underline break-all text-[var(--color-accent-primary)]">
                {SITE_URL.replace(/^https?:\/\//, '')}
              </a>
            </dd>
          </div>

          <div>
            <dt className="text-xs font-heading font-semibold uppercase tracking-wide text-[var(--color-text-muted)]">
              {t('legal.operator.repoLabel')}
            </dt>
            <dd className="mt-0.5">
              <a
                href={REPO_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 underline text-[var(--color-accent-primary)]"
              >
                {t('about.sourceCode')}
                <ExternalLink className="h-3 w-3 shrink-0" aria-hidden="true" />
              </a>
            </dd>
          </div>

          <div>
            <dt className="text-xs font-heading font-semibold uppercase tracking-wide text-[var(--color-text-muted)]">
              {t('legal.operator.contactLabel')}
            </dt>
            <dd className="mt-0.5 text-[var(--color-text-secondary)]">
              {hasEmailContact ? (
                <a href={`mailto:${CONTACT_EMAIL}`} className="underline break-all text-[var(--color-accent-primary)]">
                  {CONTACT_EMAIL}
                </a>
              ) : (
                <a
                  href={CONTACT_FALLBACK_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 underline text-[var(--color-accent-primary)]"
                >
                  {t('legal.operator.contactFallback')}
                  <ExternalLink className="h-3 w-3 shrink-0" aria-hidden="true" />
                </a>
              )}
            </dd>
          </div>

          <div>
            <dt className="text-xs font-heading font-semibold uppercase tracking-wide text-[var(--color-text-muted)]">
              {t('legal.operator.licenseLabel')}
            </dt>
            <dd className="mt-0.5 text-[var(--color-text-secondary)]">{t('legal.operator.licenseValue')}</dd>
          </div>

          <div className="sm:col-span-2">
            <dt className="text-xs font-heading font-semibold uppercase tracking-wide text-[var(--color-text-muted)]">
              {t('legal.operator.addressLabel')}
            </dt>
            <dd className="mt-0.5 text-[var(--color-text-secondary)]">
              {hasMailingAddress ? LEGAL_MAILING_ADDRESS : t('legal.operator.addressUnset')}
            </dd>
          </div>
        </dl>

        <nav aria-label={t('legal.crossLinksTitle')} className="pt-3 border-t border-[var(--color-border)] flex flex-wrap items-center gap-x-4 gap-y-2 text-xs">
          <span className="font-heading font-semibold text-[var(--color-text-muted)]">{t('legal.crossLinksTitle')}:</span>
          {POLICY_LINKS.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              aria-current={currentPath === item.href ? 'page' : undefined}
              className={
                currentPath === item.href
                  ? 'font-heading font-bold text-[var(--color-text-primary)] underline'
                  : 'underline text-[var(--color-accent-primary)] hover:opacity-85'
              }
            >
              {t(item.key)}
            </Link>
          ))}
          <Link href="/settings#privacy" className="underline text-[var(--color-accent-primary)] hover:opacity-85">
            {t('consent.manage')}
          </Link>
        </nav>

        <p className="text-xs text-[var(--color-text-muted)]">{t('legal.operator.disclaimer')}</p>
      </CardContent>
    </Card>
  );
}
