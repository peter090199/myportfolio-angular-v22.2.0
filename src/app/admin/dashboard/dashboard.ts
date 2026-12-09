import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { DatePipe, DecimalPipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { ApiService } from '../../core/api.service';
import { AuthService } from '../../core/auth.service';

interface DashboardData {
  counts: Record<string, number>;
  live_template: { key: string; name: string; published_at: string | null };
  recent_messages: { id: number; name: string; subject: string | null; status: string; is_read: boolean; created_at: string }[];
}

@Component({
  selector: 'app-dashboard',
  imports: [RouterLink, DatePipe, DecimalPipe, MatIconModule, MatButtonModule, MatProgressBarModule],
  template: `
    <div class="admin-page">
      <div class="admin-page-head">
        <div><h1>Welcome back, {{ auth.user()?.name }} 👋</h1><p>Here's what's happening with your portfolio.</p></div>
        <div class="actions">
          <a mat-stroked-button routerLink="/admin/templates"><mat-icon>palette</mat-icon>Change design</a>
          <a mat-flat-button routerLink="/admin/projects"><mat-icon>add</mat-icon>Add project</a>
        </div>
      </div>
      @if (!d()) { <mat-progress-bar mode="indeterminate" /> }
      @if (d(); as d) {
        <div class="stats">
          @for (s of stats(); track s.label) {
            <a class="stat admin-card" [routerLink]="s.link">
              <span class="ic" [style.background]="s.bg" [style.color]="s.fg"><mat-icon>{{ s.icon }}</mat-icon></span>
              <div><strong>{{ s.value | number }}</strong><span>{{ s.label }}</span>@if (s.sub) {<small>{{ s.sub }}</small>}</div>
            </a>
          }
        </div>

        <div class="two">
          <div class="admin-card live">
            <div class="row-head"><h2>Live template</h2><span class="status-pill ok"><mat-icon style="font-size:14px;width:14px;height:14px">public</mat-icon>Published</span></div>
            <p class="tpl-name">{{ d.live_template.name }}</p>
            <p class="muted">{{ d.live_template.published_at ? 'Published ' + (d.live_template.published_at | date: 'medium') : 'Using the default template' }}</p>
            <div class="btns">
              <a mat-stroked-button [routerLink]="['/admin/templates', d.live_template.key]"><mat-icon>tune</mat-icon>Customize</a>
              <a mat-button routerLink="/admin/templates">Browse templates</a>
            </div>
          </div>

          <div class="admin-card">
            <div class="row-head"><h2>Recent messages</h2><a mat-button routerLink="/admin/messages">View all</a></div>
            @for (m of d.recent_messages; track m.id) {
              <a class="msg" routerLink="/admin/messages" [class.unread]="!m.is_read">
                <span class="avatar">{{ m.name.charAt(0).toUpperCase() }}</span>
                <span class="txt"><strong>{{ m.name }}</strong><small>{{ m.subject || '(no subject)' }}</small></span>
                <small class="muted">{{ m.created_at | date: 'MMM d' }}</small>
              </a>
            } @empty { <p class="muted">No messages yet.</p> }
          </div>
        </div>

        <div class="admin-card quick">
          <h2>Quick actions</h2>
          <div class="qa">
            @for (q of quick; track q.label) { <a class="q" [routerLink]="q.link"><mat-icon>{{ q.icon }}</mat-icon>{{ q.label }}</a> }
          </div>
        </div>
      }
    </div>
  `,
  styles: `
    .stats { display: grid; grid-template-columns: repeat(auto-fill, minmax(220px, 1fr)); gap: 16px; margin-bottom: 16px; }
    .stat { display: flex; gap: 14px; align-items: center; text-decoration: none; color: inherit; transition: box-shadow .2s, transform .2s;
      &:hover { transform: translateY(-2px); box-shadow: 0 10px 30px -18px rgba(0,0,0,.3); }
      .ic { display: grid; place-items: center; width: 48px; height: 48px; border-radius: 14px; flex-shrink: 0; }
      strong { display: block; font-size: 1.6rem; line-height: 1.1; letter-spacing: -0.02em; }
      span { color: var(--mat-sys-on-surface-variant); font-size: 13px; } small { display: block; font-size: 12px; color: var(--mat-sys-primary); } }
    .two { display: grid; grid-template-columns: 1fr 1.4fr; gap: 16px; margin-bottom: 16px; @media (max-width: 900px) { grid-template-columns: 1fr; } }
    h2 { margin: 0; font: 600 1.05rem Inter, sans-serif; }
    .row-head { display: flex; align-items: center; justify-content: space-between; margin-bottom: 12px; }
    .tpl-name { font: 600 1.5rem Inter, sans-serif; margin: 8px 0 4px; }
    .btns { display: flex; gap: 8px; margin-top: 16px; }
    .msg { display: flex; gap: 12px; align-items: center; padding: 10px 8px; border-radius: 10px; text-decoration: none; color: inherit;
      &:hover { background: var(--mat-sys-surface-container); }
      &.unread strong::after { content: ''; display: inline-block; width: 7px; height: 7px; border-radius: 50%; background: var(--mat-sys-primary); margin-left: 8px; vertical-align: middle; }
      .avatar { display: grid; place-items: center; width: 36px; height: 36px; border-radius: 50%; background: var(--mat-sys-primary-container); font-weight: 600; flex-shrink: 0; }
      .txt { flex: 1; display: flex; flex-direction: column; min-width: 0; small { color: var(--mat-sys-on-surface-variant); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; } } }
    .qa { display: grid; grid-template-columns: repeat(auto-fill, minmax(190px, 1fr)); gap: 10px; margin-top: 14px; }
    .q { display: flex; gap: 10px; align-items: center; padding: 14px; border: 1px solid var(--mat-sys-outline-variant); border-radius: 12px; text-decoration: none; color: inherit; font-weight: 500;
      .mat-icon { color: var(--mat-sys-primary); } &:hover { border-color: var(--mat-sys-primary); background: var(--mat-sys-surface-container-low); } }
  `,
})
export class Dashboard implements OnInit {
  auth = inject(AuthService);
  private api = inject(ApiService);
  readonly d = signal<DashboardData | null>(null);

  readonly stats = computed(() => {
    const c = this.d()?.counts ?? {};
    return [
      { label: 'Projects', value: c['projects'], sub: `${c['projects_published'] ?? 0} published`, icon: 'work', link: '/admin/projects', bg: '#dbeafe', fg: '#1d4ed8' },
      { label: 'Unread messages', value: c['messages_unread'], sub: `${c['messages_total'] ?? 0} total`, icon: 'mail', link: '/admin/messages', bg: '#fef3c7', fg: '#b45309' },
      { label: 'AskPeds questions', value: c['ai_questions'], sub: `${c['ai_unanswered'] ?? 0} unanswered`, icon: 'smart_toy', link: '/admin/askpeds', bg: '#ede9fe', fg: '#6d28d9' },
      { label: 'Clients', value: c['clients'], sub: '', icon: 'handshake', link: '/admin/clients', bg: '#dcfce7', fg: '#15803d' },
      { label: 'Media files', value: c['media'], sub: `${((c['media_bytes'] ?? 0) / 1048576).toFixed(1)} MB`, icon: 'photo_library', link: '/admin/media', bg: '#fce7f3', fg: '#be185d' },
      { label: 'Menu items', value: c['menus'], sub: '', icon: 'menu_open', link: '/admin/menus', bg: '#e0f2fe', fg: '#0369a1' },
      { label: 'Knowledge entries', value: c['knowledge'], sub: '', icon: 'menu_book', link: '/admin/askpeds', bg: '#f1f5f9', fg: '#334155' },
      { label: 'Skills & services', value: (c['skills'] ?? 0) + (c['services'] ?? 0), sub: '', icon: 'bolt', link: '/admin/skills', bg: '#ffedd5', fg: '#c2410c' },
    ];
  });

  readonly quick = [
    { label: 'Customize design', icon: 'palette', link: '/admin/templates' },
    { label: 'Edit hero & about', icon: 'article', link: '/admin/content' },
    { label: 'Upload images', icon: 'cloud_upload', link: '/admin/media' },
    { label: 'Edit navigation', icon: 'menu_open', link: '/admin/menus' },
    { label: 'Train AskPeds AI', icon: 'school', link: '/admin/askpeds' },
    { label: 'SEO & domain', icon: 'travel_explore', link: '/admin/seo' },
  ];

  ngOnInit(): void {
    this.api.get<DashboardData>('admin/dashboard').subscribe(d => this.d.set(d));
  }
}
