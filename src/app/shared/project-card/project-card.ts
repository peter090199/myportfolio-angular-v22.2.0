import { Component, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { MatIconModule } from '@angular/material/icon';
import { ProjectCard as ProjectCardModel } from '../../core/models';

/** One card component, four looks — selected by the template's projectCardStyle (data-card on <html>). */
@Component({
  selector: 'app-project-card',
  imports: [RouterLink, MatIconModule],
  template: `
    @let p = project();
    <article class="card">
      <a class="media" [routerLink]="['/projects', p.slug]" [attr.aria-label]="p.name">
        @if (p.cover_url) {
          <img [src]="p.cover_url" [alt]="p.name + ' cover'" loading="lazy" />
        } @else {
          <div class="placeholder"><span>{{ p.name.charAt(0) }}</span></div>
        }
        @if (p.logo_url) { <img class="logo" [src]="p.logo_url" alt="" loading="lazy" /> }
      </a>
      <div class="body">
        <div class="meta">
          @if (p.category) { <span class="p-chip">{{ p.category }}</span> }
          @if (p.status === 'coming_soon') { <span class="p-chip neutral">Coming soon</span> }
          @if (p.status === 'in_progress') { <span class="p-chip neutral">In progress</span> }
          @if (p.is_featured) { <mat-icon class="star" aria-label="Featured">star</mat-icon> }
        </div>
        <h3><a [routerLink]="['/projects', p.slug]">{{ p.name }}</a></h3>
        @if (p.client) { <p class="client">for {{ p.client.name }}</p> }
        @if (p.short_description) { <p class="desc">{{ p.short_description }}</p> }
        @if (p.technologies.length) {
          <div class="tech">@for (t of p.technologies; track t) { <span>{{ t }}</span> }</div>
        }
        <div class="links">
          <a [routerLink]="['/projects', p.slug]" class="more">Details <mat-icon>arrow_forward</mat-icon></a>
          @if (p.project_url) { <a [href]="p.project_url" target="_blank" rel="noopener noreferrer" [attr.aria-label]="'Visit ' + p.name"><mat-icon>open_in_new</mat-icon></a> }
          @if (p.github_url) { <a [href]="p.github_url" target="_blank" rel="noopener noreferrer" [attr.aria-label]="p.name + ' source code'"><mat-icon>code</mat-icon></a> }
        </div>
      </div>
    </article>
  `,
  styles: `
    :host { display: block; height: 100%; }
    .card { height: 100%; display: flex; flex-direction: column; overflow: hidden; position: relative;
      background: var(--tpl-bg); border: 1px solid var(--tpl-border); border-radius: var(--tpl-radius);
      transition: transform .3s cubic-bezier(.2,.7,.2,1), box-shadow .3s, border-color .3s; }
    .card:hover { transform: translateY(-6px); box-shadow: 0 28px 50px -32px rgba(0,0,0,.45); border-color: color-mix(in srgb, var(--tpl-primary) 35%, var(--tpl-border)); }
    .media { position: relative; display: block; aspect-ratio: 16 / 9; overflow: hidden; background: var(--tpl-surface); }
    .media img:not(.logo) { width: 100%; height: 100%; object-fit: cover; transition: transform .5s; }
    .card:hover .media img:not(.logo) { transform: scale(1.04); }
    .placeholder { width: 100%; height: 100%; display: grid; place-items: center;
      background: linear-gradient(135deg, color-mix(in srgb, var(--tpl-primary) 22%, var(--tpl-surface)), color-mix(in srgb, var(--tpl-secondary) 18%, var(--tpl-surface)));
      span { font: var(--tpl-heading-weight) 3.4rem var(--tpl-font-heading); color: color-mix(in srgb, var(--tpl-primary) 60%, var(--tpl-text)); opacity: .55; } }
    .logo { position: absolute; left: 14px; bottom: 14px; width: 44px; height: 44px; object-fit: contain; border-radius: 10px; background: #fff; padding: 4px; box-shadow: 0 4px 12px rgba(0,0,0,.15); }
    .body { padding: 20px 22px 22px; display: flex; flex-direction: column; flex: 1; }
    .meta { display: flex; gap: 6px; align-items: center; flex-wrap: wrap; }
    .star { color: #f59e0b; margin-left: auto; font-size: 20px; width: 20px; height: 20px; }
    h3 { font-size: 1.25rem; margin-top: 14px !important; a { color: inherit; text-decoration: none; } a:hover { color: var(--tpl-primary); } }
    .client { color: var(--tpl-muted); font-size: .88rem; margin-top: 4px !important; }
    .desc { color: var(--tpl-muted); line-height: 1.7; margin-top: 10px !important; flex: 1; }
    .tech { display: flex; flex-wrap: wrap; gap: 6px; margin-top: 16px;
      span { font-size: .78rem; padding: 3px 10px; border-radius: 6px; background: color-mix(in srgb, var(--tpl-text) 6%, transparent); color: var(--tpl-text); } }
    .links { display: flex; align-items: center; gap: 6px; margin-top: 18px; padding-top: 16px; border-top: 1px solid var(--tpl-border);
      a { display: inline-grid; place-items: center; width: 36px; height: 36px; border-radius: 50%; color: var(--tpl-muted); text-decoration: none; transition: all .2s; }
      a:hover { color: var(--tpl-primary); background: var(--tpl-primary-soft); }
      .more { width: auto; display: inline-flex; gap: 4px; padding: 0 12px 0 0; margin-right: auto; color: var(--tpl-primary); font-weight: 600; border-radius: 0;
        &:hover { background: none; } .mat-icon { font-size: 18px; width: 18px; height: 18px; transition: transform .2s; } &:hover .mat-icon { transform: translateX(3px); } } }

    /* minimal */
    :host-context([data-card='minimal']) .card { border: 0; background: transparent; border-radius: 0; }
    :host-context([data-card='minimal']) .card:hover { box-shadow: none; transform: none; }
    :host-context([data-card='minimal']) .media { border-radius: var(--tpl-radius); }
    :host-context([data-card='minimal']) .body { padding: 18px 0 0; }
    :host-context([data-card='minimal']) .links { border-top: 0; padding-top: 0; }

    /* overlay */
    :host-context([data-card='overlay']) .card { min-height: 380px; border: 0; color: #fff; }
    :host-context([data-card='overlay']) .media { position: absolute; inset: 0; aspect-ratio: auto; }
    :host-context([data-card='overlay']) .media::after { content: ''; position: absolute; inset: 0; background: linear-gradient(180deg, rgba(0,0,0,.05) 20%, rgba(0,0,0,.82)); }
    :host-context([data-card='overlay']) .logo { top: 14px; bottom: auto; }
    :host-context([data-card='overlay']) .body { position: relative; z-index: 1; margin-top: auto; flex: 0; pointer-events: none; }
    :host-context([data-card='overlay']) .body a { pointer-events: auto; }
    :host-context([data-card='overlay']) h3, :host-context([data-card='overlay']) h3 a { color: #fff; }
    :host-context([data-card='overlay']) .desc, :host-context([data-card='overlay']) .client { color: rgba(255,255,255,.82); }
    :host-context([data-card='overlay']) .tech span { background: rgba(255,255,255,.16); color: #fff; }
    :host-context([data-card='overlay']) .links { border-color: rgba(255,255,255,.2); a { color: #fff; } .more { color: #fff; } }
    :host-context([data-card='overlay']) .p-chip { background: rgba(255,255,255,.18); color: #fff; }

    /* list */
    :host-context([data-card='list']) .card { flex-direction: row; }
    :host-context([data-card='list']) .media { width: 38%; flex-shrink: 0; aspect-ratio: auto; min-height: 220px; }
    @media (max-width: 700px) { :host-context([data-card='list']) .card { flex-direction: column; } :host-context([data-card='list']) .media { width: 100%; aspect-ratio: 16/9; min-height: 0; } }
  `,
})
export class ProjectCard {
  readonly project = input.required<ProjectCardModel>();
}
