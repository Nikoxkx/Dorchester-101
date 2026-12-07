'use client';

import { useEffect, useState } from 'react';
import { AlertCircle, Download } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/Card';
import { isDesktopApp } from '@/lib/desktop';
import { useTranslation } from '@/lib/i18n';

export function UpdateNotifier() {
  const { t } = useTranslation();
  const [updateAvailable, setUpdateAvailable] = useState(false);
  const [updateDownloaded, setUpdateDownloaded] = useState(false);
  const [isElectron] = useState(isDesktopApp);

  useEffect(() => {
    if (!isElectron) return;

    const handleUpdateAvailable = () => {
      setUpdateAvailable(true);
    };

    const handleUpdateDownloaded = () => {
      setUpdateAvailable(false);
      setUpdateDownloaded(true);
    };

    const electron = (window as any).electron;
    if (electron) {
      electron.onUpdateAvailable(handleUpdateAvailable);
      electron.onUpdateDownloaded(handleUpdateDownloaded);
    }

    return () => {
      // Cleanup listeners if needed
    };
  }, [isElectron]);

  const handleRestartAndInstall = () => {
    const electron = (window as any).electron;
    if (electron) {
      electron.restartApp();
    }
  };

  if (!isElectron) {
    return null; // Don't show on web version
  }

  return (
    <>
      {updateAvailable && (
        <Card role="status" className="fixed bottom-4 right-4 w-96 border-[var(--color-accent-primary)] bg-[var(--color-bg-raised)]">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-lg">
              <Download className="h-5 w-5 text-[var(--color-accent-primary)]" aria-hidden="true" />
              {t('update.title')}
            </CardTitle>
            <CardDescription>{t('update.downloading')}</CardDescription>
          </CardHeader>
        </Card>
      )}

      {updateDownloaded && (
        <Card role="status" className="fixed bottom-4 right-4 w-96 border-[var(--color-accent-green)] bg-[var(--color-bg-raised)]">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-lg">
              <AlertCircle className="h-5 w-5 text-[var(--color-accent-green)]" aria-hidden="true" />
              {t('update.readyTitle')}
            </CardTitle>
            <CardDescription>{t('update.readyBody')}</CardDescription>
          </CardHeader>
          <CardContent>
            <button
              type="button"
              onClick={handleRestartAndInstall}
              className="w-full rounded-lg bg-[var(--color-accent-green)] px-4 py-2 font-semibold text-white hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-accent-primary)]"
            >
              {t('update.restart')}
            </button>
          </CardContent>
        </Card>
      )}
    </>
  );
}
