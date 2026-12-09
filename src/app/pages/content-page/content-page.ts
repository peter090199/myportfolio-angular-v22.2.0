import { Component, effect, inject, input, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { ApiService } from '../../core/api.service';
import { MenuItem } from '../../core/models';
import { SeoService } from '../../core/seo.service';
import { resolveLink } from '../../public/menu-link';

/** /page/:slug — a content page created from a menu item (link type "content page"). */
@Component({
  selector: 'app-content-page',
  imports: [RouterLink, MatIconModule, MatProgressBarModule],
  template: `
    @if (page(); as p) {
      <header class="banner" [class.has-img]="!!p.banner_url" [style.background-image]="p.banner_url ? 'url(' + p.banner_url + ')' : null">
        <div class="p-container inner">
          @if (p.icon) { <span class="ic"><mat-icon>{{ p.icon }}</mat-icon></span> }
          <h1>{{ p.label || p.menu_name }}</h1>
          @if (p.short_description) { <p class="lead">{{ p.short_description }}</p> }
        </div>
      </header>
      <section class="p-section">
        <div class="p-container body">
          @if (p.image_url) { <img [src]="p.image_url" [alt]="p.label || p.menu_name" class="img" loading="lazy" /> }
          @for (para of paragraphs(p.description); track $index) { <p>{{ para }}</p> }
          @if (p.children.length) {
            <div class="children">
              @for (c of p.children; track c.id) {
                @let l = resolve(c);
                @if (l.kind === 'internal') {
                  <a class="p-surface child" [routerLink]="l.path" [fragment]="l.fragment"><mat-icon>{{ c.icon || 'arrow_forward' }}</mat-icon><span><strong>{{ c.label || c.menu_name }}</strong>@if (c.short_description) {<small>{{ c.short_description }}</small>}</span></a>
                } @else if (l.kind === 'external') {
                  <a class="p-surface child" [href]="l.href" target="_blank" rel="noopener"><mat-icon>{{ c.icon || 'open_in_new' }}</mat-icon><span><strong>{{ c.label || c.menu_name }}</strong>@if (c.short_description) {<small>{{ c.short_description }}</small>}</span></a>
                }
              }
            </div>
          }
        </div>
      </section>
    } @else if (missing()) {
      <section class="p-section"><div class="p-container nf"><h1>Page not found</h1><a class="p-btn" routerLink="/">Back home</a></div></section>
    } @else {
      <mat-progress-bar mode="indeterminate" />
    }
  `,
  styles: `
    .banner { padding: 72px 0 56px; background: var(--tpl-surface) center/cover; border-bottom: 1px solid var(--tpl-border); position: relative; }
    .banner.has-img::before { content: ''; position: absolute; inset: 0; background: rgba(0,0,0,.55); }
    .banner.has-img h1, .banner.has-img .lead { color: #fff; }
    .inner { position: relative; }
    .ic { display: inline-grid; place-items: center; width: 52px; height: 52px; border-radius: 14px; background: var(--tpl-primary); color: var(--tpl-on-primary); margin-bottom: 16px; }
    h1 { font-size: clamp(2.2rem, 5vw, 3.4rem); }
    .lead { margin-top: 12px !important; color: var(--tpl-muted); font-size: 1.1rem; max-width: 720px; }
    .body { max-width: 860px; display: grid; gap: 16px; p { color: var(--tpl-muted); line-height: 1.85; font-size: 1.05rem; } }
    .img { border-radius: var(--tpl-radius); width: 100%; }
    .children { display: grid; grid-template-columns: repeat(auto-fit, minmax(240px, 1fr)); gap: 12px; margin-top: 16px; }
    .child { display: flex; gap: 12px; padding: 18px; text-decoration: none; color: var(--tpl-text); transition: border-color .2s;
      .mat-icon { color: var(--tpl-primary); } small { display: block; color: var(--tpl-muted); } &:hover { border-color: var(--tpl-primary); } }
    .nf { text-align: center; display: grid; gap: 16px; justify-items: center; }
  `,
})
export class ContentPage {
  readonly slug = input.required<string>();
  private api = inject(ApiService);
  private seo = inject(SeoService);
  readonly page = signal<MenuItem | null>(null);
  readonly missing = signal(false);
  resolve = resolveLink;

  constructor() {
    effect(() => {
      const slug = this.slug();
      this.page.set(null);
      this.missing.set(false);
      this.api.get<MenuItem>(`public/pages/${encodeURIComponent(slug)}`).subscribe({
        next: p => {
          this.page.set(p);
          this.seo.set({ title: p.seo_title || p.label || p.menu_name, description: p.seo_description || p.short_description, image: p.banner_url, path: `/page/${p.slug}` });
        },
        error: () => this.missing.set(true),
      });
    });
  }

  paragraphs(t: string | null): string[] {
    return (t || '').split(/\n{2,}/).filter(Boolean);
  }
}
