import { Component, computed, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { MatIconModule } from '@angular/material/icon';
import { SiteService } from '../../core/site.service';

/** Published clients only. Testimonials show only when approved by the admin. */
@Component({
  selector: 'app-clients',
  imports: [RouterLink, MatIconModule],
  template: `
    <div class="p-container">
      <div class="p-head center">
        <span class="p-eyebrow">Clients</span>
        <h2 class="p-title">Trusted by</h2>
        @if (site.settings().clients_intro) { <p class="p-lead">{{ site.settings().clients_intro }}</p> }
      </div>

      <div class="logos">
        @for (c of clients(); track c.id) {
          <a class="logo p-surface" [href]="c.website_url || null" [attr.target]="c.website_url ? '_blank' : null" rel="noopener noreferrer" [title]="c.name">
            @if (c.logo_url) { <img [src]="c.logo_url" [alt]="c.name + ' logo'" loading="lazy" /> } @else { <strong>{{ c.name }}</strong> }
          </a>
        }
      </div>

      @if (testimonials().length) {
        <div class="quotes">
          @for (c of testimonials(); track c.id) {
            <figure class="p-surface quote reveal">
              <mat-icon class="q">format_quote</mat-icon>
              <blockquote>{{ c.testimonial }}</blockquote>
              <figcaption><strong>{{ c.testimonial_author || c.name }}</strong><span>{{ c.name }}@if (c.industry) { · {{ c.industry }} }</span></figcaption>
              @if (c.projects.length) {
                <div class="proj">@for (p of c.projects; track p.slug) { <a [routerLink]="['/projects', p.slug]" class="p-chip">{{ p.name }}</a> }</div>
              }
            </figure>
          }
        </div>
      }
    </div>
  `,
  styles: `
    .logos { display: grid; grid-template-columns: repeat(auto-fill, minmax(170px, 1fr)); gap: 14px; }
    .logo { display: grid; place-items: center; height: 96px; padding: 18px; text-decoration: none; color: var(--tpl-text); transition: all .25s; }
    .logo img { max-height: 54px; width: auto; object-fit: contain; filter: grayscale(1); opacity: .75; transition: all .25s; }
    .logo:hover img { filter: none; opacity: 1; }
    .logo:hover { border-color: var(--tpl-primary); }
    .quotes { display: grid; grid-template-columns: repeat(auto-fit, minmax(300px, 1fr)); gap: 18px; margin-top: 36px; }
    .quote { margin: 0; padding: 28px; }
    .q { color: var(--tpl-primary); font-size: 36px; width: 36px; height: 36px; }
    blockquote { margin: 8px 0 18px; font-size: 1.05rem; line-height: 1.75; }
    figcaption { display: flex; flex-direction: column; span { color: var(--tpl-muted); font-size: .9rem; } }
    .proj { display: flex; gap: 6px; flex-wrap: wrap; margin-top: 14px; a { text-decoration: none; } }
  `,
})
export class Clients {
  site = inject(SiteService);
  readonly clients = computed(() => this.site.content().clients);
  readonly testimonials = computed(() => this.clients().filter(c => c.testimonial));
}
