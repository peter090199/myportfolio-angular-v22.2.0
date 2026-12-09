import { Component, DestroyRef, OnDestroy, afterNextRender, computed, inject, signal } from '@angular/core';
import { NavigationEnd, Router, RouterLink } from '@angular/router';
import { NgTemplateOutlet } from '@angular/common';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatMenuModule } from '@angular/material/menu';
import { MatTooltipModule } from '@angular/material/tooltip';
import { filter } from 'rxjs';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ThemeService } from '../../services/theme.service';
import { SiteService } from '../../core/site.service';
import { MenuItem } from '../../core/models';
import { internal, resolveLink } from '../../public/menu-link';
import { NavSubmenu } from './nav-submenu';

/** Dynamic navigation: menus and nested submenus come from the database (GET /public/site). */
@Component({
  selector: 'app-navbar',
  standalone: true,
  templateUrl: './navbar.html',
  styleUrl: './navbar.scss',
  imports: [RouterLink, NgTemplateOutlet, MatButtonModule, MatIconModule, MatMenuModule, MatTooltipModule, NavSubmenu],
})
export class Navbar implements OnDestroy {
  site = inject(SiteService);
  themeService = inject(ThemeService);
  private router = inject(Router);

  readonly menuOpen = signal(false);
  readonly scrolled = signal(false);
  readonly activeSection = signal('home');
  readonly expanded = signal<Set<number>>(new Set());

  readonly cfg = computed(() => this.site.config());
  readonly brand = computed(() => this.cfg()?.branding.logoText || this.site.settings().site_name || 'Portfolio');
  readonly logoUrl = computed(() => this.cfg()?.branding.logoUrl || this.site.settings().logo_url || null);
  readonly cta = computed(() => {
    const h = this.cfg()?.header;
    return h?.showCta && h.ctaLabel ? { label: h.ctaLabel, link: internal(h.ctaLink || '/#contact') } : null;
  });

  resolve = resolveLink;
  private navObserver?: IntersectionObserver;
  private onScroll = () => this.scrolled.set(window.scrollY > 12);

  constructor() {
    afterNextRender(() => {
      window.addEventListener('scroll', this.onScroll, { passive: true });
      this.onScroll();
      this.trackSections();
    });
    this.router.events.pipe(filter(e => e instanceof NavigationEnd), takeUntilDestroyed(inject(DestroyRef))).subscribe(() => {
      this.menuOpen.set(false);
      setTimeout(() => this.trackSections(), 300);
    });
  }

  ngOnDestroy(): void {
    this.navObserver?.disconnect();
    if (typeof window !== 'undefined') window.removeEventListener('scroll', this.onScroll);
  }

  toggleMenu(): void {
    this.menuOpen.update(v => !v);
  }

  closeMenu(): void {
    this.menuOpen.set(false);
  }

  toggleGroup(id: number): void {
    this.expanded.update(s => {
      const n = new Set(s);
      n.has(id) ? n.delete(id) : n.add(id);
      return n;
    });
  }

  /** Highlight a top-level item when its section (route fragment) is in view. */
  isActive(item: MenuItem): boolean {
    const link = resolveLink(item);
    if (link.kind === 'internal') {
      if (link.fragment) return this.router.url.split('#')[0].split('?')[0] === '/' && this.activeSection() === link.fragment;
      return link.path !== '/' && this.router.url.startsWith(link.path);
    }
    return item.children?.some(c => this.isActive(c)) ?? false;
  }

  private trackSections(): void {
    this.navObserver?.disconnect();
    const sections = document.querySelectorAll('section[id]');
    if (!sections.length) return;
    this.navObserver = new IntersectionObserver(
      entries => entries.forEach(e => e.isIntersecting && this.activeSection.set(e.target.id)),
      { rootMargin: '-45% 0px -50% 0px' },
    );
    sections.forEach(s => this.navObserver!.observe(s));
  }
}
