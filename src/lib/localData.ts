'use client';

import type { TranslationKey } from '@/i18n/en';
import { useAppStore } from '@/stores/appStore';
import { useBadgeStore } from '@/stores/badgeStore';
import { usePrivacyStore } from '@/stores/privacyStore';

export interface StorageInventoryItem {
  key: string;
  mechanism: 'localStorage' | 'Cache Storage';
  category: 'essential' | 'preference' | 'offline';
  purposeKey: TranslationKey;
  retentionKey: TranslationKey;
}

/**
 * Exhaustive inventory of browser storage entries written by DOR101.
 * Rendered on `/cookies` so the Cookie & Local Storage Policy cannot drift from
 * the keys the code actually creates. DOR101 sets zero first-party HTTP cookies.
 */
export const LOCAL_STORAGE_INVENTORY: readonly StorageInventoryItem[] = [
  {
    key: 'dor101-privacy-choice',
    mechanism: 'localStorage',
    category: 'essential',
    purposeKey: 'cookies.item.privacyChoice',
    retentionKey: 'cookies.retention.untilCleared',
  },
  {
    key: 'dor101-settings',
    mechanism: 'localStorage',
    category: 'preference',
    purposeKey: 'cookies.item.settings',
    retentionKey: 'cookies.retention.untilCleared',
  },
  {
    key: 'dor101-temp-unit',
    mechanism: 'localStorage',
    category: 'preference',
    purposeKey: 'cookies.item.tempUnit',
    retentionKey: 'cookies.retention.untilCleared',
  },
  {
    key: 'dor101:read-notifications',
    mechanism: 'localStorage',
    category: 'preference',
    purposeKey: 'cookies.item.notifications',
    retentionKey: 'cookies.retention.untilCleared',
  },
  {
    key: 'dor101:recent-search',
    mechanism: 'localStorage',
    category: 'preference',
    purposeKey: 'cookies.item.recentSearches',
    retentionKey: 'cookies.retention.untilCleared',
  },
  {
    key: 'dor101-notes:*',
    mechanism: 'localStorage',
    category: 'preference',
    purposeKey: 'cookies.item.notes',
    retentionKey: 'cookies.retention.untilCleared',
  },
  {
    key: 'dor101:report-draft',
    mechanism: 'localStorage',
    category: 'preference',
    purposeKey: 'cookies.item.reportDraft',
    retentionKey: 'cookies.retention.untilCleared',
  },
  {
    key: 'dor101-verify:*',
    mechanism: 'localStorage',
    category: 'preference',
    purposeKey: 'cookies.item.verify',
    retentionKey: 'cookies.retention.untilCleared',
  },
  {
    key: 'dor101-badges',
    mechanism: 'localStorage',
    category: 'preference',
    purposeKey: 'cookies.item.badges',
    retentionKey: 'cookies.retention.untilCleared',
  },
  {
    key: 'dor101-install-dismissed',
    mechanism: 'localStorage',
    category: 'preference',
    purposeKey: 'cookies.item.installDismissed',
    retentionKey: 'cookies.retention.untilCleared',
  },
  {
    key: 'dor101:permissions-dismissed',
    mechanism: 'localStorage',
    category: 'preference',
    purposeKey: 'cookies.item.permissionsDismissed',
    retentionKey: 'cookies.retention.untilCleared',
  },
  {
    key: 'dor101-wear-toast-dismissed-v1',
    mechanism: 'localStorage',
    category: 'preference',
    purposeKey: 'cookies.item.wearDismissed',
    retentionKey: 'cookies.retention.untilCleared',
  },
  {
    key: 'dor101-weather-cache-v1',
    mechanism: 'localStorage',
    category: 'offline',
    purposeKey: 'cookies.item.weatherCache',
    retentionKey: 'cookies.retention.replaced',
  },
  {
    key: 'dor101-shell-*',
    mechanism: 'Cache Storage',
    category: 'offline',
    purposeKey: 'cookies.item.shellCache',
    retentionKey: 'cookies.retention.update',
  },
  {
    key: 'dor101-tiles-*',
    mechanism: 'Cache Storage',
    category: 'offline',
    purposeKey: 'cookies.item.tileCache',
    retentionKey: 'cookies.retention.tileLimit',
  },
];

/** Detect the browser's Global Privacy Control (GPC) opt-out signal. */
export function hasGlobalPrivacyControl(): boolean {
  if (typeof navigator === 'undefined') return false;
  return (navigator as Navigator & { globalPrivacyControl?: boolean }).globalPrivacyControl === true;
}

/**
 * Remove every DOR101-owned key from localStorage, sessionStorage, Zustand
 * stores, and Service Worker Cache Storage without touching data belonging to
 * other applications. Useful on shared or public library computers.
 */
export async function clearAllLocalSiteData(): Promise<void> {
  if (typeof window !== 'undefined') {
    for (const area of [window.localStorage, window.sessionStorage]) {
      try {
        const toRemove: string[] = [];
        for (let i = 0; i < area.length; i += 1) {
          const key = area.key(i);
          if (key && key.startsWith('dor101')) toRemove.push(key);
        }
        for (const key of toRemove) area.removeItem(key);
      } catch {
        // Private browsing or blocked storage: continue resetting in-memory stores.
      }
    }
    if ('caches' in window) {
      try {
        const names = await window.caches.keys();
        await Promise.all(
          names.filter((name) => name.startsWith('dor101-')).map((name) => window.caches.delete(name)),
        );
      } catch {
        // Cache Storage unavailable or restricted.
      }
    }
  }
  useBadgeStore.getState().reset();
  useAppStore.getState().resetAll();
  usePrivacyStore.getState().choose('unset');
}
