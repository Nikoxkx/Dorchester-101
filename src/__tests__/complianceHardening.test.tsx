import { act, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { NextRequest } from 'next/server';
import { LANGUAGES } from '@/i18n/config';
import { dictionaries } from '@/i18n';
import { makeTranslator } from '@/i18n/runtime';
import { useAppStore, type Language } from '@/stores/appStore';
import { useBadgeStore } from '@/stores/badgeStore';
import { usePrivacyStore } from '@/stores/privacyStore';
import { clearAllLocalSiteData, hasGlobalPrivacyControl, LOCAL_STORAGE_INVENTORY } from '@/lib/localData';
import { PUBLIC_ROUTES, SITE_URL } from '@/lib/site';

vi.mock('@/components/layout/MainLayout', () => ({
  MainLayout: ({ children }: { children: React.ReactNode }) => <main>{children}</main>,
}));

import CookiesPage from '@/app/cookies/page';
import RefundPage from '@/app/refund/page';
import { ReportProblem } from '@/components/a11y/ReportProblem';
import { FieldNotes } from '@/components/pwa/FieldNotes';
import { VerifyButton } from '@/components/resources/VerifyButton';
import { GET as getSearch } from '@/app/api/search/route';
import { GET as getResources } from '@/app/api/resources/route';
import { GET as getDocs } from '@/app/api/docs/route';

beforeEach(() => {
  window.localStorage.clear();
  window.sessionStorage.clear();
  useAppStore.getState().setLanguage('en');
  usePrivacyStore.getState().choose('unset');
  useBadgeStore.getState().reset();
});

describe('compliance & privacy hardening', () => {
  it('includes /cookies and /refund in PUBLIC_ROUTES for sitemap indexing', () => {
    expect(PUBLIC_ROUTES).toContain('/cookies');
    expect(PUBLIC_ROUTES).toContain('/refund');
  });

  it('renders /cookies with complete storage inventory and interactive analytics controls across all 9 languages', () => {
    render(<CookiesPage />);
    for (const item of LOCAL_STORAGE_INVENTORY) {
      expect(screen.getByText(item.key)).toBeTruthy();
    }
    for (const language of LANGUAGES) {
      const code = language.code as Language;
      act(() => useAppStore.getState().setLanguage(code));
      const t = makeTranslator(dictionaries[code], code);
      expect(screen.getByRole('heading', { name: t('cookies.title') })).toBeTruthy();
      expect(screen.getByRole('heading', { name: t('legal.operator.title') })).toBeTruthy();
    }
    act(() => useAppStore.getState().setLanguage('en'));
    fireEvent.click(screen.getByRole('button', { name: dictionaries.en['consent.accept'] }));
    expect(usePrivacyStore.getState().choice).toBe('allow');
    fireEvent.click(screen.getByRole('button', { name: dictionaries.en['consent.decline'] }));
    expect(usePrivacyStore.getState().choice).toBe('decline');
  });

  it('renders /refund honestly describing zero fees across all 9 languages', () => {
    render(<RefundPage />);
    for (const language of LANGUAGES) {
      const code = language.code as Language;
      act(() => useAppStore.getState().setLanguage(code));
      const t = makeTranslator(dictionaries[code], code);
      expect(screen.getByRole('heading', { name: t('refund.title') })).toBeTruthy();
      expect(screen.getByText(t('refund.freeBody'))).toBeTruthy();
    }
  });

  it('clearAllLocalSiteData removes every dor101* key and dor101-* Cache Storage entry without touching foreign data', async () => {
    window.localStorage.setItem('dor101-notes:global', '[{"id":"1","text":"hi"}]');
    window.localStorage.setItem('dor101:report-draft', '{"place":"x"}');
    window.localStorage.setItem('dor101-verify:place-1', '{"count":2}');
    window.localStorage.setItem('dor101:recent-search', '["food"]');
    window.localStorage.setItem('unrelated-app-key', 'keep-me');
    useBadgeStore.getState().earn('first-visit');
    usePrivacyStore.getState().choose('allow');

    const deleted: string[] = [];
    Object.defineProperty(window, 'caches', {
      configurable: true,
      value: {
        keys: async () => ['dor101-shell-v4.16.0', 'dor101-tiles-v4.16.0', 'foreign-cache'],
        delete: async (name: string) => {
          deleted.push(name);
          return true;
        },
      },
    });

    await clearAllLocalSiteData();

    expect(window.localStorage.getItem('dor101-notes:global')).toBeNull();
    expect(window.localStorage.getItem('dor101:report-draft')).toBeNull();
    expect(window.localStorage.getItem('dor101-verify:place-1')).toBeNull();
    expect(window.localStorage.getItem('dor101:recent-search')).toBeNull();
    expect(window.localStorage.getItem('unrelated-app-key')).toBe('keep-me');
    expect(deleted.sort()).toEqual(['dor101-shell-v4.16.0', 'dor101-tiles-v4.16.0']);
    expect(usePrivacyStore.getState().choice).toBe('unset');
    expect(Object.keys(useBadgeStore.getState().earned)).toHaveLength(0);
  });

  it('detects navigator.globalPrivacyControl accurately', () => {
    const original = (navigator as Navigator & { globalPrivacyControl?: boolean }).globalPrivacyControl;
    Object.defineProperty(navigator, 'globalPrivacyControl', { configurable: true, value: true });
    expect(hasGlobalPrivacyControl()).toBe(true);
    Object.defineProperty(navigator, 'globalPrivacyControl', { configurable: true, value: false });
    expect(hasGlobalPrivacyControl()).toBe(false);
    Object.defineProperty(navigator, 'globalPrivacyControl', { configurable: true, value: original });
  });

  it('requires explicit privacy consent in ReportProblem before copying/sending and supports Escape close', async () => {
    render(<ReportProblem />);
    fireEvent.click(screen.getByRole('button', { name: dictionaries.en['error.reportProblem'] }));
    expect(screen.getByRole('dialog')).toBeTruthy();

    fireEvent.click(screen.getByRole('button', { name: dictionaries.en['common.copy'] }));
    expect(screen.getByRole('alert').textContent).toContain(dictionaries.en['report.consentRequired']);

    fireEvent.keyDown(window, { key: 'Escape' });
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull());
  });

  it('labels FieldNotes input and requires local-storage consent before saving a note', () => {
    render(<FieldNotes scope="test-scope" />);
    const input = screen.getByLabelText(dictionaries.en['notes.placeholder']);
    fireEvent.change(input, { target: { value: 'Call office Monday' } });
    fireEvent.click(screen.getByRole('button', { name: dictionaries.en['common.save'] }));
    expect(screen.getByRole('alert').textContent).toContain(dictionaries.en['notes.consentRequired']);
    expect(window.localStorage.getItem('dor101-notes:test-scope')).toBeNull();

    fireEvent.click(screen.getByRole('checkbox'));
    fireEvent.click(screen.getByRole('button', { name: dictionaries.en['common.save'] }));
    expect(screen.getByText('Call office Monday')).toBeTruthy();
  });

  it('labels VerifyButton honestly as device-local instead of multi-person confirmation', () => {
    render(<VerifyButton resourceId="test-resource" />);
    const button = screen.getByRole('button');
    expect(button.textContent).not.toMatch(/person confirmed|people confirmed/i);
    fireEvent.click(button);
    expect(button.textContent).toMatch(/this device/i);
  });

  it('marks search and filtered resource API responses private and removes unowned dor101.org from /api/docs', async () => {
    const searchRes = await getSearch(new NextRequest('http://localhost:3000/api/search?q=eviction'));
    expect(searchRes.headers.get('cache-control')).toContain('private');

    const filteredRes = await getResources(new NextRequest('http://localhost:3000/api/resources?q=housing'));
    expect(filteredRes.headers.get('cache-control')).toContain('private');

    const unfilteredRes = await getResources(new NextRequest('http://localhost:3000/api/resources'));
    expect(unfilteredRes.headers.get('cache-control')).toContain('public');

    const docsRes = await getDocs();
    const docsJson = await docsRes.json();
    expect(JSON.stringify(docsJson)).not.toContain('dor101.org');
    expect(docsJson.servers[0].url).toBe(SITE_URL);
    expect(docsJson.paths['/api/notifications'].post).toBeUndefined();
  });
});
