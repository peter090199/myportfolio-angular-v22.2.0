import { Component, computed, inject, signal } from '@angular/core';
import { BreakpointObserver } from '@angular/cdk/layout';
import { toSignal } from '@angular/core/rxjs-interop';
import { NavigationEnd, Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { MatSidenavModule } from '@angular/material/sidenav';
import { MatToolbarModule } from '@angular/material/toolbar';
import { MatListModule } from '@angular/material/list';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatMenuModule } from '@angular/material/menu';
import { MatBadgeModule } from '@angular/material/badge';
import { MatTooltipModule } from '@angular/material/tooltip';
import { filter, map } from 'rxjs';
import { AuthService } from '../../core/auth.service';
import { ThemeService } from '../../services/theme.service';
import { ChangePasswordDialog } from './change-password';
import { MatDialog } from '@angular/material/dialog';

interface NavItem { path: string; label: string; icon: string; exact?: boolean; }

@Component({
  selector: 'app-admin-layout',
  imports: [RouterOutlet, RouterLink, RouterLinkActive, MatSidenavModule, MatToolbarModule, MatListModule, MatIconModule, MatButtonModule, MatMenuModule, MatBadgeModule, MatTooltipModule],
  templateUrl: './admin-layout.html',
  styleUrl: './admin-layout.scss',
})
export class AdminLayout {
  auth = inject(AuthService);
  private router = inject(Router);
  private dialog = inject(MatDialog);

  readonly isMobile = toSignal(inject(BreakpointObserver).observe('(max-width: 1023px)').pipe(map(r => r.matches)), { initialValue: false });
  readonly opened = signal(true);
  readonly sidenavOpen = computed(() => (this.isMobile() ? this.opened() && this.mobileOpen() : true));
  readonly mobileOpen = signal(false);

  readonly groups: { title: string; items: NavItem[] }[] = [
    { title: 'Overview', items: [{ path: '/admin', label: 'Dashboard', icon: 'space_dashboard', exact: true }] },
    { title: 'Design', items: [
      { path: '/admin/templates', label: 'Website templates', icon: 'palette' },
      { path: '/admin/menus', label: 'Menus & submenus', icon: 'menu_open' },
      { path: '/admin/media', label: 'Media library', icon: 'photo_library' },
    ] },
    { title: 'Content', items: [
      { path: '/admin/content', label: 'Portfolio content', icon: 'article' },
      { path: '/admin/projects', label: 'Projects', icon: 'work' },
      { path: '/admin/clients', label: 'Clients', icon: 'handshake' },
      { path: '/admin/skills', label: 'Skills', icon: 'bolt' },
      { path: '/admin/experience', label: 'Experience', icon: 'timeline' },
      { path: '/admin/services', label: 'Services', icon: 'design_services' },
    ] },
    { title: 'Engage', items: [
      { path: '/admin/askpeds', label: 'AskPeds AI', icon: 'smart_toy' },
      { path: '/admin/messages', label: 'Contact messages', icon: 'mail' },
    ] },
    { title: 'Configure', items: [
      { path: '/admin/seo', label: 'Domain & SEO', icon: 'travel_explore' },
      { path: '/admin/settings', label: 'Website settings', icon: 'settings' },
    ] },
  ];

  constructor() {
    // The admin uses its own fixed Material theme, never the public template's.
    inject(ThemeService).clear();
    this.router.events.pipe(filter(e => e instanceof NavigationEnd)).subscribe(() => this.mobileOpen.set(false));
  }

  toggle(): void {
    if (this.isMobile()) this.mobileOpen.update(v => !v);
    else this.opened.update(v => !v);
  }

  changePassword(): void {
    this.dialog.open(ChangePasswordDialog, { width: '460px' });
  }
}
