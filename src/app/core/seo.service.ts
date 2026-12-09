import { Injectable, inject, DOCUMENT } from '@angular/core';
import { Meta, Title } from '@angular/platform-browser';
import { SiteService } from './site.service';

/** Per-page <title>, meta description, Open Graph tags and canonical link. */
@Injectable({ providedIn: 'root' })
export class SeoService {
  private title = inject(Title);
  private meta = inject(Meta);
  private doc = inject(DOCUMENT);
  private site = inject(SiteService);

  set(opts: { title?: string | null; description?: string | null; image?: string | null; path?: string } = {}): void {
    const s = this.site.settings();
    const siteName = s.site_name || 'Portfolio';
    const title = opts.title ? `${opts.title} · ${siteName}` : (s.seo_title || siteName);
    const description = opts.description || s.seo_description || s.tagline || '';
    const image = opts.image || s.og_image_url || '';
    const base = (s.canonical_url || this.doc.location.origin).replace(/\/$/, '');
    const url = base + (opts.path ?? this.doc.location.pathname);

    this.title.setTitle(title);
    this.tag('name', 'description', description);
    if (s.seo_keywords) this.tag('name', 'keywords', s.seo_keywords);
    this.tag('property', 'og:title', title);
    this.tag('property', 'og:description', description);
    this.tag('property', 'og:type', 'website');
    this.tag('property', 'og:url', url);
    this.tag('property', 'og:site_name', siteName);
    if (image) this.tag('property', 'og:image', image.startsWith('http') ? image : base + image);
    this.tag('name', 'twitter:card', image ? 'summary_large_image' : 'summary');

    let link = this.doc.querySelector<HTMLLinkElement>('link[rel="canonical"]');
    if (!link) {
      link = this.doc.createElement('link');
      link.rel = 'canonical';
      this.doc.head.appendChild(link);
    }
    link.href = url;
  }

  private tag(attr: 'name' | 'property', key: string, content: string): void {
    this.meta.updateTag({ [attr]: key, content } as never, `${attr}="${key}"`);
  }
}
