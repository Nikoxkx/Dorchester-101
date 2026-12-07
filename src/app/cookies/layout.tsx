import { socialMetadata } from '@/lib/social';
import type { Metadata } from 'next';
import { SITE_URL } from '@/lib/site';

export const metadata: Metadata = {
  title: 'Cookie & local storage policy — DOR101',
  description: 'Exact browser localStorage keys, Service Worker offline caches, and optional cookieless analytics choices on DOR101.',
  alternates: { canonical: '/cookies' },
  ...socialMetadata({
    title: 'Cookie & local storage policy — DOR101',
    description: 'Browser storage keys, offline caches, and optional analytics choices.',
    url: `${SITE_URL}/cookies`,
  }),
};

export default function CookiesLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
