/**
 * React 19-compatible SEO head updater syncing document title, meta description,
 * Open Graph tags, Twitter tags, and canonical URL dynamically from Firestore settings.
 */
import { useEffect } from 'react';
import type { SiteSettings } from '../types/portfolio';

function upsertMeta(selector: string, attr: 'name' | 'property', key: string, content: string) {
  let tag = document.head.querySelector<HTMLMetaElement>(selector);
  if (!tag) {
    tag = document.createElement('meta');
    tag.setAttribute(attr, key);
    document.head.appendChild(tag);
  }
  tag.setAttribute('content', content);
}

export function SeoHead({ settings }: { settings: SiteSettings }) {
  useEffect(() => {
    if (settings.pageTitle) {
      document.title = settings.pageTitle;
      upsertMeta('meta[property="og:title"]', 'property', 'og:title', settings.pageTitle);
      upsertMeta('meta[name="twitter:title"]', 'name', 'twitter:title', settings.pageTitle);
    }
    if (settings.metaDescription) {
      upsertMeta('meta[name="description"]', 'name', 'description', settings.metaDescription);
      upsertMeta('meta[property="og:description"]', 'property', 'og:description', settings.metaDescription);
      upsertMeta('meta[name="twitter:description"]', 'name', 'twitter:description', settings.metaDescription);
    }
    if (settings.canonicalUrl) {
      let canonical = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]');
      if (!canonical) {
        canonical = document.createElement('link');
        canonical.setAttribute('rel', 'canonical');
        document.head.appendChild(canonical);
      }
      canonical.setAttribute('href', settings.canonicalUrl);
    }
  }, [settings.pageTitle, settings.metaDescription, settings.canonicalUrl]);

  return null;
}
