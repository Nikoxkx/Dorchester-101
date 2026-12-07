import { socialMetadata } from '@/lib/social';
import type { Metadata } from 'next';
import { SITE_URL } from '@/lib/site';

export const metadata: Metadata = {
  title: 'Refund & no-fees policy — DOR101',
  description: 'DOR101 is completely free to use and does not collect payments, fees, or donations.',
  alternates: { canonical: '/refund' },
  ...socialMetadata({
    title: 'Refund & no-fees policy — DOR101',
    description: 'DOR101 is free and collects no payments.',
    url: `${SITE_URL}/refund`,
  }),
};

export default function RefundLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
