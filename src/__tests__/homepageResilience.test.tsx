import { act, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { useAppStore } from '@/stores/appStore';
import { dictionaries } from '@/i18n';

vi.mock('@/components/layout/MainLayout', () => ({ MainLayout: ({ children }: { children: React.ReactNode }) => <main>{children}</main> }));
vi.mock('@/components/dashboard/EmergencyBanner', () => ({ EmergencyBanner: () => null }));
vi.mock('@/hooks/useNow', () => ({ useHydratedNow: () => Date.parse('2026-10-31T16:00:00Z') }));

import DashboardPage from '@/app/page';

const article = { id: 'story', title: 'A local story', source: 'Local paper', link: 'https://example.com/story', publishedAt: '2026-10-30T12:00:00Z', category: 'community', language: 'en' };
const market = { acs: { status: 'live', vintage: '2020–2024', retrievedAt: '2026-10-31T12:00:00Z', metrics: { medianGrossRent: 2000 } }, derived: {} };
const json = (body: unknown) => new Response(JSON.stringify(body), { status: 200 });
const failure = () => new Response('', { status: 503 });
function deferred<T>() {
  let resolve!: (value: T) => void;
  const promise = new Promise<T>((done) => { resolve = done; });
  return { promise, resolve };
}

beforeEach(() => {
  useAppStore.getState().resetAll();
  const state = useAppStore.getState();
  state.setAutoRefresh(false);
  state.setAccessibility('reduceMotion', 'on');
  state.setHomeLayout({ ...state.homeLayout, hidden: state.homeLayout.order.filter((id) => id !== 'glance' && id !== 'news') });
});
afterEach(() => vi.unstubAllGlobals());

describe('homepage live data resilience', () => {
  it('shows news without waiting for a slow market response and labels a partial feed', async () => {
    const slowMarket = deferred<Response>();
    vi.stubGlobal('fetch', vi.fn((url: string) => url.startsWith('/api/news')
      ? Promise.resolve(json({ articles: [article], feeds: [{ status: 'empty' }, { status: 'failed' }] }))
      : slowMarket.promise));
    render(<DashboardPage />);
    expect(await screen.findByText('A local story')).toBeTruthy();
    expect(screen.getByText('1 of 2 feeds responded.')).toBeTruthy();
    await act(async () => { slowMarket.resolve(json(market)); });
    expect(await screen.findByText(/2020–2024.*B25064/)).toBeTruthy();
  });

  it('distinguishes failed requests from empty results and removes old data after a failed refresh', async () => {
    let fail = false;
    vi.stubGlobal('fetch', vi.fn(async (url: string) => fail ? failure() : json(url.startsWith('/api/news') ? { articles: [article], feeds: [] } : market)));
    render(<DashboardPage />);
    expect(await screen.findByText('A local story')).toBeTruthy();
    expect(await screen.findByText(/2020–2024.*B25064/)).toBeTruthy();
    await waitFor(() => expect(useAppStore.getState().lastUpdated).toBeTruthy());
    const lastSuccess = useAppStore.getState().lastUpdated;
    fail = true;
    act(() => window.dispatchEvent(new Event('refreshData')));
    expect(await screen.findByText(dictionaries.en['news.error'])).toBeTruthy();
    expect(screen.queryByText('A local story')).toBeNull();
    expect(screen.queryByText(dictionaries.en['news.empty'])).toBeNull();
    const rentCard = screen.getByText(dictionaries.en['stats.medianRent']).parentElement!;
    await waitFor(() => expect(within(rentCard).getByText(dictionaries.en['error.dataUnavailable'])).toBeTruthy());
    expect(screen.getByText(dictionaries.en['settings.refreshFailed'])).toBeTruthy();
    expect(useAppStore.getState().lastUpdated).toBe(lastSuccess);
  });

  it('does not let an older retry overwrite a newer successful response', async () => {
    const oldNews = deferred<Response>();
    let newsRequests = 0;
    vi.stubGlobal('fetch', vi.fn((url: string) => {
      if (!url.startsWith('/api/news')) return Promise.resolve(json(market));
      newsRequests++;
      if (newsRequests === 1) return oldNews.promise;
      return Promise.resolve(json({ articles: [{ ...article, title: 'Newer story' }], feeds: [] }));
    }));
    render(<DashboardPage />);
    act(() => window.dispatchEvent(new Event('refreshData')));
    expect(await screen.findByText('Newer story')).toBeTruthy();
    await act(async () => { oldNews.resolve(json({ articles: [article], feeds: [] })); });
    expect(screen.getByText('Newer story')).toBeTruthy();
    expect(screen.queryByText('A local story')).toBeNull();
  });

  it('times out a stalled request rather than leaving the news skeleton indefinitely', async () => {
    vi.useFakeTimers();
    try {
      vi.stubGlobal('fetch', vi.fn((url: string, options?: RequestInit) => {
        if (!url.startsWith('/api/news')) return Promise.resolve(json(market));
        return new Promise<Response>((_resolve, reject) => {
          options?.signal?.addEventListener('abort', () => reject(new Error('aborted')));
        });
      }));
      render(<DashboardPage />);
      await act(async () => { await vi.advanceTimersByTimeAsync(35_000); });
      expect(screen.getByText(dictionaries.en['news.error'])).toBeTruthy();
    } finally {
      vi.useRealTimers();
    }
  });

  it('retries a failed news request without treating the failure as an empty feed', async () => {
    let fail = true;
    vi.stubGlobal('fetch', vi.fn(async (url: string) => url.startsWith('/api/news')
      ? (fail ? failure() : json({ articles: [article], feeds: [] }))
      : json(market)));
    render(<DashboardPage />);
    const error = await screen.findByText(dictionaries.en['news.error']);
    fail = false;
    fireEvent.click(within(error.parentElement!).getByRole('button', { name: dictionaries.en['common.retry'] }));
    expect(await screen.findByText('A local story')).toBeTruthy();
    expect(screen.queryByText(dictionaries.en['news.error'])).toBeNull();
  });
});
