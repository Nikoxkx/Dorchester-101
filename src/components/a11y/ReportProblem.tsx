'use client';

import { useCallback, useEffect, useId, useRef, useState } from 'react';
import Link from 'next/link';
import { AnimatePresence, motion } from 'framer-motion';
import { Flag, Trash2, X } from 'lucide-react';
import { useI18n } from '@/i18n/hook';
import { useAnnounce } from '@/components/providers/LiveRegion';
import { CONTACT_EMAIL, CONTACT_FALLBACK_URL, hasEmailContact } from '@/lib/site';
import { Button } from '@/components/ui/Button';
import { cn } from '@/lib/utils';

/**
 * Report-a-problem dialog.
 *
 * The honest version of "contact us" without a backend: the message is
 * assembled here, handed to the visitor's own mail client or GitHub Issues,
 * and kept locally in this browser until sent or cleared. Nothing is POSTed
 * to a server we do not run, and visitors explicitly acknowledge the external
 * channel & no-sensitive-data notice before opening it.
 */
const DRAFT_KEY = 'dor101:report-draft';

interface Draft {
  place: string;
  detail: string;
  page: string;
  savedAt: string;
}

function readDraft(): Draft | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.localStorage.getItem(DRAFT_KEY);
    return raw ? (JSON.parse(raw) as Draft) : null;
  } catch {
    return null;
  }
}

export function ReportProblem({ triggerClass }: { triggerClass?: string }) {
  const { t, format } = useI18n();
  const announce = useAnnounce();
  const [open, setOpen] = useState(false);
  const placeId = useId();
  const detailId = useId();
  const consentId = useId();
  const consentErrorId = useId();
  const titleId = useId();
  const [initialDraft] = useState(() => (typeof window === 'undefined' ? null : readDraft()));
  const [place, setPlace] = useState(initialDraft?.place ?? '');
  const [detail, setDetail] = useState(initialDraft?.detail ?? '');
  const [hadDraft, setHadDraft] = useState(Boolean(initialDraft && (initialDraft.place || initialDraft.detail)));
  const [consent, setConsent] = useState(false);
  const [consentError, setConsentError] = useState(false);
  const [copied, setCopied] = useState(false);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const dialogRef = useRef<HTMLDivElement>(null);
  const firstField = useRef<HTMLInputElement>(null);

  const closeDialog = useCallback(() => {
    setOpen(false);
    setConsentError(false);
    window.setTimeout(() => triggerRef.current?.focus(), 0);
  }, []);

  useEffect(() => {
    if (!open) return;
    const focusTimer = window.setTimeout(() => firstField.current?.focus(), 40);
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        closeDialog();
        return;
      }
      if (event.key === 'Tab' && dialogRef.current) {
        const focusables = dialogRef.current.querySelectorAll<HTMLElement>(
          'a[href], button:not([disabled]), input:not([disabled]), textarea:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])',
        );
        if (focusables.length === 0) return;
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first.focus();
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.clearTimeout(focusTimer);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [open, closeDialog]);

  const body = [
    t('feedback.previewPage', { page: typeof window !== 'undefined' ? window.location.pathname : '' }),
    t('feedback.previewPlace', { place: place || '-' }),
    '',
    detail,
    '',
    t('feedback.previewPrepared', { version: process.env.NEXT_PUBLIC_APP_VERSION ?? 'dev', date: format.date(new Date(), 'medium') }),
  ].join('\n');

  const mailto = `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(t('feedback.subject'))}&body=${encodeURIComponent(body)}`;

  function requireConsent(): boolean {
    if (consent) {
      setConsentError(false);
      return true;
    }
    setConsentError(true);
    announce(t('report.consentRequired'), 'assertive');
    return false;
  }

  async function copy(text: string) {
    if (!requireConsent()) return;
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      announce(t('common.copied'), 'polite');
      window.setTimeout(() => setCopied(false), 2500);
    } catch {
      const node = document.querySelector<HTMLPreElement>('[data-report-preview]');
      if (node) window.getSelection()?.selectAllChildren(node);
    }
    saveDraft();
  }

  function saveDraft() {
    const draft: Draft = {
      place,
      detail,
      page: typeof window !== 'undefined' ? window.location.pathname : '',
      savedAt: new Date().toISOString(),
    };
    try {
      window.localStorage.setItem(DRAFT_KEY, JSON.stringify(draft));
      setHadDraft(true);
      announce(t('feedback.draftSaved'), 'polite');
    } catch {
      /* storage disabled: the message is still in the textarea */
    }
  }

  function clearDraft() {
    try {
      window.localStorage.removeItem(DRAFT_KEY);
    } catch {
      /* ignore */
    }
    setPlace('');
    setDetail('');
    setHadDraft(false);
    setConsent(false);
    setConsentError(false);
    announce(t('report.draftCleared'), 'polite');
  }

  return (
    <>
      <button
        ref={triggerRef}
        type="button"
        onClick={() => setOpen(true)}
        className={cn(
          'inline-flex items-center gap-1.5 text-xs font-heading font-medium',
          'text-[var(--color-text-muted)] hover:text-[var(--color-accent-primary)] underline-offset-2',
          'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-accent-primary)] rounded-[var(--radius-sm)]',
          triggerClass,
        )}
      >
        <Flag className="w-3.5 h-3.5" aria-hidden="true" />
        {t('error.reportProblem')}
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            className="fixed inset-0 z-[85] flex items-end sm:items-center justify-center p-0 sm:p-4"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18 }}
          >
            <button
              type="button"
              tabIndex={-1}
              aria-label={t('common.close')}
              className="absolute inset-0 bg-[var(--color-scrim)] cursor-default"
              onClick={closeDialog}
            />
            <motion.div
              ref={dialogRef}
              role="dialog"
              aria-modal="true"
              aria-labelledby={titleId}
              initial={{ y: 24, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: 12, opacity: 0 }}
              transition={{ duration: 0.22, ease: [0.16, 0.84, 0.44, 1] }}
              className="relative w-full sm:max-w-lg rounded-t-[var(--radius-lg)] sm:rounded-[var(--radius-lg)] border border-[var(--color-border)] bg-[var(--color-bg-raised)] p-5 shadow-[var(--shadow-lg)] max-h-[85vh] overflow-y-auto"
            >
              <div className="flex items-start justify-between gap-4">
                <h2 id={titleId} className="font-display text-lg font-bold">
                  {t('error.reportProblem')}
                </h2>
                <button
                  type="button"
                  onClick={closeDialog}
                  aria-label={t('common.close')}
                  className="rounded-[var(--radius-sm)] p-1.5 hover:bg-[var(--color-bg-tertiary)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-accent-primary)]"
                >
                  <X className="w-4 h-4" aria-hidden="true" />
                </button>
              </div>

              <p className="text-sm text-[var(--color-text-muted)] mt-1">{t('feedback.body')}</p>
              {hadDraft && (
                <div className="mt-2 flex items-center justify-between gap-2 text-xs">
                  <p className="text-[var(--color-accent-green)]">{t('feedback.draftSaved')}</p>
                  <button
                    type="button"
                    onClick={clearDraft}
                    className="inline-flex items-center gap-1 font-heading font-semibold text-[var(--color-accent-secondary)] underline underline-offset-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-accent-primary)] rounded"
                  >
                    <Trash2 className="h-3 w-3" aria-hidden="true" />
                    {t('report.clearDraft')}
                  </button>
                </div>
              )}

              <div className="mt-4 space-y-3">
                <div>
                  <label htmlFor={placeId} className="block text-xs font-heading font-semibold mb-1">
                    {t('feedback.fieldPlace')}
                  </label>
                  <input
                    ref={firstField}
                    id={placeId}
                    value={place}
                    onChange={(e) => setPlace(e.target.value)}
                    placeholder={t('feedback.placePlaceholder')}
                    className="w-full rounded-[var(--radius-md)] border border-[var(--color-border)] bg-[var(--color-bg-secondary)] px-3 py-2 text-sm focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-accent-primary)]"
                  />
                </div>
                <div>
                  <label htmlFor={detailId} className="block text-xs font-heading font-semibold mb-1">
                    {t('feedback.fieldDetail')}
                  </label>
                  <textarea
                    id={detailId}
                    value={detail}
                    onChange={(e) => setDetail(e.target.value)}
                    rows={4}
                    className="w-full rounded-[var(--radius-md)] border border-[var(--color-border)] bg-[var(--color-bg-secondary)] px-3 py-2 text-sm focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-accent-primary)]"
                  />
                </div>
              </div>

              <div className="mt-4 rounded-[var(--radius-md)] border border-[var(--color-border)] bg-[var(--color-bg-secondary)] p-3">
                <span className="block text-[10px] font-heading font-semibold uppercase tracking-wide text-[var(--color-text-muted)]">
                  {t('feedback.preview')}
                </span>
                <pre data-report-preview className="mt-1 whitespace-pre-wrap break-words font-mono text-[11px] leading-relaxed text-[var(--color-text-secondary)]">
                  {body}
                </pre>
              </div>

              <div className="mt-3 rounded-[var(--radius-md)] border border-[var(--color-border)] bg-[var(--color-bg-secondary)]/70 p-3 space-y-2 text-xs">
                <p className="text-[var(--color-text-secondary)] leading-relaxed">
                  {t('report.privacyWarning')}{' '}
                  <Link href="/privacy" onClick={closeDialog} className="underline text-[var(--color-accent-primary)]">
                    {t('legal.privacyTitle')}
                  </Link>
                  {' · '}
                  <Link href="/terms" onClick={closeDialog} className="underline text-[var(--color-accent-primary)]">
                    {t('legal.termsTitle')}
                  </Link>
                </p>
                <label htmlFor={consentId} className="flex items-start gap-2 cursor-pointer text-[var(--color-text-primary)]">
                  <input
                    id={consentId}
                    type="checkbox"
                    checked={consent}
                    onChange={(e) => {
                      setConsent(e.target.checked);
                      if (e.target.checked) setConsentError(false);
                    }}
                    aria-invalid={consentError}
                    aria-describedby={consentError ? consentErrorId : undefined}
                    className="mt-0.5 h-4 w-4 shrink-0 rounded accent-[var(--color-accent-primary)] focus-visible:ring-2 focus-visible:ring-[var(--color-accent-primary)]"
                  />
                  <span className="leading-snug">{t('report.consentLabel')}</span>
                </label>
                {consentError && (
                  <p id={consentErrorId} role="alert" className="font-heading font-semibold text-[var(--color-accent-secondary)]">
                    {t('report.consentRequired')}
                  </p>
                )}
              </div>

              <div className="mt-4 flex flex-col sm:flex-row gap-2">
                {hasEmailContact ? (
                  <a
                    href={mailto}
                    onClick={(e) => {
                      if (!requireConsent()) {
                        e.preventDefault();
                        return;
                      }
                      saveDraft();
                    }}
                    className="dor101-button flex-1 inline-flex items-center justify-center rounded-[var(--radius-lg)] bg-[var(--color-accent-primary)] px-4 py-2 text-center font-heading text-sm font-medium text-white transition-colors hover:brightness-110 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-accent-primary)] focus-visible:ring-offset-2"
                  >
                    {t('feedback.mailto')}
                  </a>
                ) : (
                  <p className="flex-1 text-xs text-[var(--color-text-muted)] self-center">{t('feedback.issuesOnly')}</p>
                )}
                <a
                  href={CONTACT_FALLBACK_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={(e) => {
                    if (!requireConsent()) {
                      e.preventDefault();
                      return;
                    }
                    saveDraft();
                  }}
                  className="flex-1 inline-flex items-center justify-center rounded-[var(--radius-lg)] border border-[var(--color-border)] px-4 py-2 text-center font-heading text-sm font-medium text-[var(--color-text-primary)] hover:bg-[var(--color-bg-tertiary)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-accent-primary)]"
                >
                  {t('about.openSource')}
                </a>
                <Button type="button" variant="ghost" onClick={() => copy(body)}>
                  {copied ? t('common.copied') : t('common.copy')}
                </Button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
