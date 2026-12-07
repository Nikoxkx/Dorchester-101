'use client';

import { motion, type Variants } from 'framer-motion';
import { ReceiptText } from 'lucide-react';
import { MainLayout } from '@/components/layout/MainLayout';
import { Card, CardContent } from '@/components/ui/Card';
import { OperatorDetailsCard } from '@/components/legal/OperatorDetailsCard';
import { useI18n } from '@/i18n/hook';
import type { TranslationKey } from '@/i18n/en';

const pv: Variants = { initial: { opacity: 0, y: 20 }, enter: { opacity: 1, y: 0, transition: { duration: 0.4 } } };

const SECTIONS: ReadonlyArray<{ title: TranslationKey; body: TranslationKey }> = [
  { title: 'refund.freeTitle', body: 'refund.freeBody' },
  { title: 'refund.scamTitle', body: 'refund.scamBody' },
  { title: 'refund.thirdPartyTitle', body: 'refund.thirdPartyBody' },
  { title: 'refund.changesTitle', body: 'refund.changesBody' },
  { title: 'refund.contactTitle', body: 'refund.contactBody' },
];

export default function RefundPage() {
  const { t, format } = useI18n();
  const updated = format.date(new Date(2026, 11, 7), 'long');

  return (
    <MainLayout>
      <motion.div variants={pv} initial="initial" animate="enter" className="max-w-3xl mx-auto space-y-8">
        <header className="space-y-2">
          <h1 className="font-display text-3xl font-bold flex items-center gap-3">
            <ReceiptText className="w-8 h-8 text-[var(--color-accent-primary)] shrink-0" aria-hidden="true" />
            {t('refund.title')}
          </h1>
          <p className="text-[var(--color-text-secondary)]">{t('refund.subtitle')}</p>
          <p className="text-sm text-[var(--color-text-muted)]">{t('legal.lastUpdated', { date: updated })}</p>
        </header>

        <aside className="rounded-xl border border-[var(--color-border)] bg-[var(--color-bg-secondary)] p-4" aria-labelledby="refund-review-title">
          <h2 id="refund-review-title" className="font-heading font-semibold">{t('refund.reviewTitle')}</h2>
          <p className="mt-1 text-sm text-[var(--color-text-secondary)]">{t('refund.reviewBody')}</p>
        </aside>

        <Card>
          <CardContent className="py-6 prose prose-sm max-w-none text-[var(--color-text-secondary)] space-y-6">
            {SECTIONS.map((section) => (
              <section key={section.title} className="space-y-2">
                <h2 className="font-heading font-semibold text-lg text-[var(--color-text-primary)]">
                  {t(section.title)}
                </h2>
                <p>{t(section.body)}</p>
              </section>
            ))}
          </CardContent>
        </Card>

        <OperatorDetailsCard currentPath="/refund" />
      </motion.div>
    </MainLayout>
  );
}
