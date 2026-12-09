import { Component, computed, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { MatIconModule } from '@angular/material/icon';
import { SiteService } from '../../core/site.service';
import { resolveLink } from '../../public/menu-link';
import { SocialIcon } from '../social-icon';

@Component({
  selector: 'app-footer',
  standalone: true,
  imports: [RouterLink, MatIconModule, SocialIcon],
  templateUrl: './footer.html',
  styleUrl: './footer.scss',
})
export class Footer {
  site = inject(SiteService);
  currentYear = new Date().getFullYear();
  resolve = resolveLink;

  readonly cfg = computed(() => this.site.config());
  readonly s = computed(() => this.site.settings());
  readonly layout = computed(() => this.cfg()?.footer.layout ?? 'simple');
  readonly brand = computed(() => this.cfg()?.branding.logoText || this.s().site_name || 'Portfolio');
  readonly note = computed(() => this.cfg()?.footer.text || this.s().footer_note || '');
  readonly socials = computed(() => (this.cfg()?.footer.showSocial !== false ? this.s().social_links ?? [] : []).filter(l => l?.url));
  readonly links = computed(() => this.site.menus().filter(m => m.record_status !== 0 && m.link_type !== 'dropdown'));
  readonly groups = computed(() => this.site.menus().filter(m => m.children.length));
}
