'use client';

import { useState, useSyncExternalStore } from 'react';
import Link from 'next/link';
import { motion, type Variants } from 'framer-motion';
import { Cookie, Trash2 } from 'lucide-react';
import { MainLayout } from '@/components/layout/MainLayout';
import { Card, CardContent } from '@/components/ui/Card';
import { OperatorDetailsCard } from '@/components/legal/OperatorDetailsCard';
import { useI18n } from '@/i18n/hook';
import {
  clearAllLocalSiteData,
  hasGlobalPrivacyControl,
  LOCAL_STORAGE_INVENTORY,
} from '@/lib/localData';
import { usePrivacyStore } from '@/stores/privacyStore';

const pv: Variants = { initial: { opacity: 0, y: 20 }, enter: { opacity: 1, y: 0, transition: { duration: 0.4 } } };
const subscribeNoop = () => () => {};

export default function CookiesPage() {
  const { t, format } = useI18n();
  const updated = format.date(new Date(2026, 11, 7), 'long');
  const choice = usePrivacyStore((s) => s.choice);
  const choose = usePrivacyStore((s) => s.choose);
  const gpc = useSyncExternalStore(subscribeNoop, hasGlobalPrivacyControl, () => false);
  const [cleared, setCleared] = useState(false);

  async function handleClearAll() {
    await clearAllLocalSiteData();
    setCleared(true);
  }

  return (
    <MainLayout>
      <motion.div variants={pv} initial="initial" animate="enter" className="max-w-4xl mx-auto space-y-8">
        <header className="space-y-2">
          <h1 className="font-display text-3xl font-bold flex items-center gap-3">
            <Cookie className="w-8 h-8 text-[var(--color-accent-primary)] shrink-0" aria-hidden="true" />
            {t('cookies.title')}
          </h1>
          <p className="text-[var(--color-text-secondary)]">{t('cookies.subtitle')}</p>
          <p className="text-sm text-[var(--color-text-muted)]">{t('legal.lastUpdated', { date: updated })}</p>
        </header>

        <aside className="rounded-xl border border-[var(--color-border)] bg-[var(--color-bg-secondary)] p-4" aria-labelledby="cookies-review-title">
          <h2 id="cookies-review-title" className="font-heading font-semibold">{t('cookies.reviewTitle')}</h2>
          <p className="mt-1 text-sm text-[var(--color-text-secondary)]">{t('cookies.reviewBody')}</p>
        </aside>

        <Card>
          <CardContent className="py-6 space-y-6 text-sm text-[var(--color-text-secondary)] leading-relaxed">
            <section className="space-y-2">
              <h2 className="font-heading font-semibold text-lg text-[var(--color-text-primary)]">
                {format.number(1)}. {t('cookies.summaryTitle')}
              </h2>
              <p>{t('cookies.summaryBody')}</p>
            </section>

            <section className="space-y-2">
              <h2 className="font-heading font-semibold text-lg text-[var(--color-text-primary)]">
                {format.number(2)}. {t('cookies.consentTitle')}
              </h2>
              <p>{t('cookies.consentBody')}</p>
              <p className="text-xs rounded-lg border border-[var(--color-border)] bg-[var(--color-bg-secondary)] px-3 py-2 text-[var(--color-text-primary)]">
                {gpc ? t('settings.gpcActive') : t('settings.gpcInactive')}
              </p>
            </section>

            <section className="space-y-3">
              <h2 className="font-heading font-semibold text-lg text-[var(--color-text-primary)]">
                {format.number(3)}. {t('cookies.tableTitle')}
              </h2>
              <p>{t('cookies.tableIntro')}</p>
              <div className="overflow-x-auto rounded-lg border border-[var(--color-border)]">
                <table className="w-full text-start border-collapse text-xs sm:text-sm">
                  <thead className="bg-[var(--color-bg-secondary)] text-[var(--color-text-primary)] font-heading">
                    <tr>
                      <th scope="col" className="px-3 py-2.5 text-start font-semibold border-b border-[var(--color-border)]">
                        {t('cookies.col.key')}
                      </th>
                      <th scope="col" className="px-3 py-2.5 text-start font-semibold border-b border-[var(--color-border)]">
                        {t('cookies.col.mechanism')}
                      </th>
                      <th scope="col" className="px-3 py-2.5 text-start font-semibold border-b border-[var(--color-border)]">
                        {t('cookies.col.category')}
                      </th>
                      <th scope="col" className="px-3 py-2.5 text-start font-semibold border-b border-[var(--color-border)]">
                        {t('cookies.col.purpose')}
                      </th>
                      <th scope="col" className="px-3 py-2.5 text-start font-semibold border-b border-[var(--color-border)]">
                        {t('cookies.col.retention')}
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[var(--color-border)]">
                    {LOCAL_STORAGE_INVENTORY.map((item) => (
                      <tr key={item.key} className="align-top">
                        <th scope="row" className="px-3 py-2.5 font-mono text-xs text-[var(--color-text-primary)] font-normal whitespace-nowrap text-start">
                          {item.key}
                        </th>
                        <td className="px-3 py-2.5 whitespace-nowrap">{item.mechanism}</td>
                        <td className="px-3 py-2.5 whitespace-nowrap">{t(`cookies.cat.${item.category}`)}</td>
                        <td className="px-3 py-2.5 min-w-[200px]">{t(item.purposeKey)}</td>
                        <td className="px-3 py-2.5 whitespace-nowrap text-[var(--color-text-muted)]">{t(item.retentionKey)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>

            <section className="space-y-2">
              <h2 className="font-heading font-semibold text-lg text-[var(--color-text-primary)]">
                {format.number(4)}. {t('cookies.thirdPartyTitle')}
              </h2>
              <p>{t('cookies.thirdPartyBody')}</p>
            </section>

            <section className="space-y-3">
              <h2 className="font-heading font-semibold text-lg text-[var(--color-text-primary)]">
                {format.number(5)}. {t('cookies.manageTitle')}
              </h2>
              <p>{t('cookies.manageBody')}</p>
              <div className="rounded-xl border border-[var(--color-border)] bg-[var(--color-bg-secondary)] p-4 space-y-3">
                <p className="font-heading text-xs font-semibold text-[var(--color-text-primary)]">
                  {choice === 'allow' ? t('cookies.analyticsStatusOn') : t('cookies.analyticsStatusOff')}
                </p>
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    aria-pressed={choice === 'decline'}
                    onClick={() => {
                      choose('decline');
                      setCleared(false);
                    }}
                    className={`rounded-lg px-3.5 py-2 text-xs font-heading font-semibold border transition-colors ${
                      choice === 'decline'
                        ? 'bg-[var(--color-accent-primary)] text-white border-[var(--color-accent-primary)]'
                        : 'bg-[var(--color-bg-raised)] text-[var(--color-text-primary)] border-[var(--color-border-strong)] hover:border-[var(--color-accent-primary)]'
                    }`}
                  >
                    {t('consent.decline')}
                  </button>
                  <button
                    type="button"
                    aria-pressed={choice === 'allow'}
                    onClick={() => {
                      choose('allow');
                      setCleared(false);
                    }}
                    className={`rounded-lg px-3.5 py-2 text-xs font-heading font-semibold border transition-colors ${
                      choice === 'allow'
                        ? 'bg-[var(--color-accent-primary)] text-white border-[var(--color-accent-primary)]'
                        : 'bg-[var(--color-bg-raised)] text-[var(--color-text-primary)] border-[var(--color-border-strong)] hover:border-[var(--color-accent-primary)]'
                    }`}
                  >
                    {t('consent.accept')}
                  </button>
                  <button
                    type="button"
                    onClick={handleClearAll}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--color-accent-secondary)] px-3.5 py-2 text-xs font-heading font-semibold text-[var(--color-accent-secondary)] hover:bg-[var(--color-accent-secondary)] hover:text-white transition-colors"
                  >
                    <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                    {t('cookies.clearNow')}
                  </button>
                  <Link
                    href="/settings#privacy"
                    className="inline-flex items-center rounded-lg px-3 py-2 text-xs font-heading font-semibold underline text-[var(--color-accent-primary)]"
                  >
                    {t('consent.manage')}
                  </Link>
                </div>
                {cleared && (
                  <p role="status" className="text-xs font-medium text-[var(--color-accent-green)]">
                    {t('cookies.clearedNow')}
                  </p>
                )}
              </div>
            </section>
          </CardContent>
        </Card>

        <OperatorDetailsCard currentPath="/cookies" />
      </motion.div>
    </MainLayout>
  );
}
