import { Injectable, signal, inject, DOCUMENT } from '@angular/core';
import { TemplateConfig } from '../core/models';

const FONT_LINK_ID = 'tpl-fonts';
const MAT_FONT_TOKENS = [
  'body-large', 'body-medium', 'body-small', 'label-large', 'label-medium', 'label-small',
  'title-large', 'title-medium', 'title-small', 'headline-large', 'headline-medium', 'headline-small',
];

/**
 * Template theme engine. Turns a template configuration into CSS custom properties,
 * Angular Material (M3) system tokens and data-attributes on <html>, so every shared
 * section component re-styles itself without any per-template markup or content.
 *
 * Also keeps the original visitor light/dark toggle (shown when the template enables it).
 */
@Injectable({ providedIn: 'root' })
export class ThemeService {
  private doc = inject(DOCUMENT);
  private applied: string[] = [];
  private lastConfig: TemplateConfig | null = null;
  private lastKey = '';

  /** Visitor override of the template's mode (null = follow template). */
  readonly visitorMode = signal<'dark' | 'light' | null>(this.readStoredMode());
  readonly theme = signal<'dark' | 'light'>('light');

  toggle(): void {
    const next = this.theme() === 'dark' ? 'light' : 'dark';
    this.visitorMode.set(next);
    try { localStorage.setItem('theme', next); } catch { /* storage unavailable */ }
    if (this.lastConfig) this.apply(this.lastConfig, this.lastKey);
  }

  apply(cfg: TemplateConfig, templateKey: string, opts: { allowVisitorMode?: boolean } = { allowVisitorMode: true }): void {
    this.lastConfig = cfg;
    this.lastKey = templateKey;
    const root = this.doc.documentElement;

    const visitor = opts.allowVisitorMode && cfg.header.showThemeToggle ? this.visitorMode() : null;
    const mode = visitor ?? cfg.mode;
    const c = { ...cfg.colors };
    if (mode !== cfg.mode) {
      // Generic counterpart palette keeps brand colours but swaps the neutrals.
      Object.assign(c, mode === 'dark'
        ? { background: '#0f1115', surface: '#171a21', text: '#e6e8ee', muted: '#9aa3b2', border: '#262b36' }
        : { background: '#ffffff', surface: '#f5f6f8', text: '#1f2329', muted: '#6b7280', border: '#e5e7eb' });
    }
    this.theme.set(mode);

    const onPrimary = this.contrast(c.primary);
    const heading = `'${cfg.typography.headingFont}', system-ui, sans-serif`;
    const body = `'${cfg.typography.bodyFont}', system-ui, sans-serif`;

    const vars: Record<string, string> = {
      '--tpl-primary': c.primary,
      '--tpl-secondary': c.secondary,
      '--tpl-bg': c.background,
      '--tpl-surface': c.surface,
      '--tpl-text': c.text,
      '--tpl-muted': c.muted,
      '--tpl-border': c.border,
      '--tpl-on-primary': onPrimary,
      '--tpl-primary-soft': `color-mix(in srgb, ${c.primary} 12%, ${c.background})`,
      '--tpl-radius': `${cfg.radius}px`,
      '--tpl-font-heading': heading,
      '--tpl-font-body': body,
      '--tpl-base-size': `${cfg.typography.baseSize}px`,
      '--tpl-heading-weight': String(cfg.typography.headingWeight),
      '--tpl-hero-overlay': String(cfg.hero.overlay),
      // Angular Material M3 system tokens → Material components follow the template.
      '--mat-sys-primary': c.primary,
      '--mat-sys-on-primary': onPrimary,
      '--mat-sys-primary-container': `color-mix(in srgb, ${c.primary} 16%, ${c.background})`,
      '--mat-sys-on-primary-container': c.text,
      '--mat-sys-secondary': c.secondary,
      '--mat-sys-secondary-container': `color-mix(in srgb, ${c.secondary} 16%, ${c.background})`,
      '--mat-sys-on-secondary-container': c.text,
      '--mat-sys-background': c.background,
      '--mat-sys-on-background': c.text,
      '--mat-sys-surface': c.background,
      '--mat-sys-on-surface': c.text,
      '--mat-sys-on-surface-variant': c.muted,
      '--mat-sys-surface-container-lowest': c.background,
      '--mat-sys-surface-container-low': c.surface,
      '--mat-sys-surface-container': c.surface,
      '--mat-sys-surface-container-high': `color-mix(in srgb, ${c.surface} 85%, ${c.text})`,
      '--mat-sys-surface-container-highest': `color-mix(in srgb, ${c.surface} 80%, ${c.text})`,
      '--mat-sys-outline': `color-mix(in srgb, ${c.muted} 70%, ${c.background})`,
      '--mat-sys-outline-variant': c.border,
    };
    for (const t of MAT_FONT_TOKENS) vars[`--mat-sys-${t}-font`] = t.startsWith('headline') || t.startsWith('title') ? heading : body;

    this.clearVars();
    for (const [k, v] of Object.entries(vars)) root.style.setProperty(k, v);
    this.applied = Object.keys(vars);
    root.style.colorScheme = mode;

    const attrs: Record<string, string> = {
      'data-template': templateKey,
      'data-mode': mode,
      'data-btn': cfg.buttonStyle,
      'data-card': cfg.projectCardStyle,
      'data-hero': cfg.hero.layout,
      'data-header': cfg.header.layout,
      'data-footer': cfg.footer.layout,
      'data-contact': cfg.contactLayout,
      'data-anim': cfg.animations ? 'on' : 'off',
    };
    for (const [k, v] of Object.entries(attrs)) root.setAttribute(k, v);
    root.setAttribute('data-theme', mode); // legacy attribute used by older styles
    root.classList.add('site-theme');

    this.loadFonts([cfg.typography.headingFont, cfg.typography.bodyFont]);
    if (cfg.branding.faviconUrl) this.setFavicon(cfg.branding.faviconUrl);
  }

  /** Remove template styling (admin dashboard uses its own fixed Material theme). */
  clear(): void {
    const root = this.doc.documentElement;
    this.clearVars();
    root.style.colorScheme = '';
    root.classList.remove('site-theme');
    for (const a of ['data-template', 'data-mode', 'data-btn', 'data-card', 'data-hero', 'data-header', 'data-footer', 'data-contact', 'data-anim', 'data-theme']) {
      root.removeAttribute(a);
    }
    this.lastConfig = null;
  }

  setFavicon(url: string): void {
    let link = this.doc.querySelector<HTMLLinkElement>('link[rel="icon"]');
    if (!link) {
      link = this.doc.createElement('link');
      link.rel = 'icon';
      this.doc.head.appendChild(link);
    }
    link.href = url;
  }

  private loadFonts(fonts: string[]): void {
    const families = [...new Set(fonts)].map(f => `family=${encodeURIComponent(f).replace(/%20/g, '+')}:wght@300;400;500;600;700;800`).join('&');
    const href = `https://fonts.googleapis.com/css2?${families}&display=swap`;
    let link = this.doc.getElementById(FONT_LINK_ID) as HTMLLinkElement | null;
    if (!link) {
      link = this.doc.createElement('link');
      link.id = FONT_LINK_ID;
      link.rel = 'stylesheet';
      this.doc.head.appendChild(link);
    }
    if (link.href !== href) link.href = href;
  }

  private clearVars(): void {
    for (const k of this.applied) this.doc.documentElement.style.removeProperty(k);
    this.applied = [];
  }

  private contrast(hex: string): string {
    const h = hex.replace('#', '');
    const full = h.length === 3 ? h.split('').map(x => x + x).join('') : h;
    const [r, g, b] = [0, 2, 4].map(i => parseInt(full.slice(i, i + 2), 16) / 255)
      .map(v => (v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4)));
    const lum = 0.2126 * r + 0.7152 * g + 0.0722 * b;
    return lum > 0.45 ? '#111418' : '#ffffff';
  }

  private readStoredMode(): 'dark' | 'light' | null {
    try {
      const v = localStorage.getItem('theme');
      return v === 'dark' || v === 'light' ? v : null;
    } catch {
      return null;
    }
  }
}
