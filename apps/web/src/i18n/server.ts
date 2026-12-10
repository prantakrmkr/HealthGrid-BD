import 'server-only';
import i18next from 'i18next';
import resourcesToBackend from 'i18next-resources-to-backend';

if (!i18next.isInitialized) {
  i18next
    .use(
      resourcesToBackend((locale: string, namespace: string) =>
        import(`@healthgrid/contracts/src/locales/${locale}/${namespace}.json`),
      ),
    )
    .init({
      fallbackLng: 'en',
      supportedLngs: ['en', 'bn'],
      defaultNS: 'translation',
      interpolation: { escapeValue: false },
    });
}

export default i18next;
