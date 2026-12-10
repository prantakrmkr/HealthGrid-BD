'use client';

import { useRouter, usePathname } from 'next/navigation';
import { useCallback } from 'react';
import { SUPPORTED_LOCALES, type Locale } from '@healthgrid/contracts';

export function LocaleSwitcher() {
  const router = useRouter();
  const pathname = usePathname();
  const switchTo = useCallback(
    (locale: Locale) => {
      document.cookie = `locale=${locale}; path=/; max-age=${60 * 60 * 24 * 365}; samesite=strict`;
      router.refresh();
      // Replace the leading /en/ or /bn/ segment if present, else reload.
      if (pathname) {
        const parts = pathname.split('/').filter(Boolean);
        if (parts[0] === 'en' || parts[0] === 'bn') {
          parts[0] = locale;
          router.push('/' + parts.join('/'));
        }
      }
    },
    [router, pathname],
  );
  return (
    <select
      aria-label="Change language"
      onChange={(e) => switchTo(e.target.value as Locale)}
      defaultValue="en"
      className="rounded-md border border-gray-300 px-2 py-1 text-sm"
    >
      {SUPPORTED_LOCALES.map((l) => (
        <option key={l} value={l}>{l === 'en' ? 'English' : 'বাংলা'}</option>
      ))}
    </select>
  );
}
