import { Component, OnDestroy, OnInit, effect, inject, input, signal } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { firstValueFrom } from 'rxjs';
import { ApiService } from '../core/api.service';
import { MenuItem, TemplateConfig } from '../core/models';
import { SiteService } from '../core/site.service';
import { ThemeService } from '../services/theme.service';
import { Navbar } from '../shared/navbar/navbar';
import { Footer } from '../shared/footer/footer';
import { Landing } from '../shared/landing/landing';

export interface PreviewMessage { type: 'tpl-preview'; key: string; config: TemplateConfig; }

/**
 * Renders the real public site with a DRAFT template configuration.
 * Route is guarded (admin only) and the draft is fetched from an authenticated admin endpoint,
 * so drafts are never exposed publicly. The editor pushes unsaved changes via postMessage.
 */
@Component({
  selector: 'app-preview-host',
  imports: [Navbar, Footer, Landing, MatProgressBarModule],
  template: `
    @if (ready()) {
      <div class="preview-badge">Preview · {{ key() }}{{ menusMode() ? ' · all menus incl. hidden' : '' }}</div>
      <app-navbar />
      <main><app-landing /></main>
      <app-footer />
    } @else {
      <mat-progress-bar mode="indeterminate" />
    }
  `,
  styles: `
    .preview-badge { position: fixed; left: 12px; bottom: 12px; z-index: 2000; padding: 6px 12px; border-radius: 999px;
      background: #111827; color: #fff; font: 600 12px Inter, sans-serif; opacity: .85; pointer-events: none; }
  `,
})
export class PreviewHost implements OnInit, OnDestroy {
  readonly key = input.required<string>();
  private api = inject(ApiService);
  private site = inject(SiteService);
  private theme = inject(ThemeService);
  private route = inject(ActivatedRoute);
  readonly ready = signal(false);
  readonly menusMode = signal(false);

  private onMessage = (e: MessageEvent<PreviewMessage>) => {
    if (e.origin !== window.location.origin || e.data?.type !== 'tpl-preview') return;
    this.site.previewKey.set(e.data.key);
    this.site.previewConfig.set(e.data.config);
  };

  constructor() {
    effect(() => {
      const cfg = this.site.config();
      if (cfg && this.ready()) this.theme.apply(cfg, this.site.templateKey(), { allowVisitorMode: false });
    });
  }

  async ngOnInit(): Promise<void> {
    window.addEventListener('message', this.onMessage);
    await this.site.load();
    const draft = await firstValueFrom(this.api.get<{ key: string; config: TemplateConfig }>(`admin/templates/${this.key()}/draft`));
    this.site.previewKey.set(draft.key);
    this.site.previewConfig.set(draft.config);

    if (this.route.snapshot.queryParamMap.get('menus') === 'all') {
      // Menu preview: include hidden items so the admin sees the navigation before making it visible.
      this.menusMode.set(true);
      this.site.previewMenus.set(await firstValueFrom(this.api.get<MenuItem[]>('admin/menus')));
    }
    this.ready.set(true);
    window.parent?.postMessage({ type: 'tpl-preview-ready' }, window.location.origin);
  }

  ngOnDestroy(): void {
    window.removeEventListener('message', this.onMessage);
    this.site.previewConfig.set(null);
    this.site.previewKey.set(null);
    this.site.previewMenus.set(null);
    this.theme.clear();
  }
}
