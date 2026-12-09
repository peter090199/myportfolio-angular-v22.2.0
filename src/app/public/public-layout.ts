import { Component, OnDestroy, effect, inject } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { MatIconModule } from '@angular/material/icon';
import { SiteService } from '../core/site.service';
import { SeoService } from '../core/seo.service';
import { ThemeService } from '../services/theme.service';
import { Navbar } from '../shared/navbar/navbar';
import { Footer } from '../shared/footer/footer';
import { ChatbotComponent } from '../components/chatbot-component/chatbot-component';

/**
 * Public site shell. Loads the shared content once and applies the PUBLISHED template.
 * Switching templates in the admin changes only the configuration that this shell applies.
 */
@Component({
  selector: 'app-public-layout',
  imports: [RouterOutlet, Navbar, Footer, ChatbotComponent, MatProgressBarModule, MatIconModule],
  template: `
    @if (site.data()) {
      <app-navbar />
      <main id="main"><router-outlet /></main>
      <app-footer />
      @if (site.askpeds()?.enabled !== false) { <app-chatbot-component /> }
    } @else if (site.error()) {
      <div class="state">
        <mat-icon>cloud_off</mat-icon>
        <h2>We'll be right back</h2>
        <p>{{ site.error() }}</p>
        <button class="p-btn" (click)="site.load(true)">Try again</button>
      </div>
    } @else {
      <mat-progress-bar mode="indeterminate" />
    }
  `,
  styles: `
    :host { display: block; min-height: 100vh; }
    main { min-height: 70vh; }
    .state { min-height: 80vh; display: grid; place-content: center; text-align: center; gap: 12px; padding: 24px; }
    .state .mat-icon { font-size: 48px; width: 48px; height: 48px; margin: 0 auto; opacity: .6; }
  `,
})
export class PublicLayout implements OnDestroy {
  site = inject(SiteService);
  private theme = inject(ThemeService);
  private seo = inject(SeoService);

  constructor() {
    this.site.load();
    effect(() => {
      const cfg = this.site.config();
      if (cfg) this.theme.apply(cfg, this.site.templateKey());
    });
    effect(() => {
      const s = this.site.settings();
      if (this.site.data()) {
        this.seo.set();
        if (s.favicon_url && !this.site.config()?.branding.faviconUrl) this.theme.setFavicon(s.favicon_url);
      }
    });
  }

  ngOnDestroy(): void {
    this.theme.clear();
  }
}
