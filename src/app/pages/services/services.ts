import { Component, computed, inject } from '@angular/core';
import { MatIconModule } from '@angular/material/icon';
import { SiteService } from '../../core/site.service';

@Component({
  selector: 'app-services',
  imports: [MatIconModule],
  template: `
    <div class="p-container">
      <div class="p-head center">
        <span class="p-eyebrow">Services</span>
        <h2 class="p-title">What I can build for you</h2>
        @if (site.settings().services_intro) { <p class="p-lead">{{ site.settings().services_intro }}</p> }
      </div>
      <div class="grid">
        @for (s of services(); track s.id; let i = $index) {
          <article class="p-surface card reveal" [style.animation-delay.ms]="i * 70">
            @if (s.image_url) { <img [src]="s.image_url" [alt]="s.title" loading="lazy" /> }
            <span class="icon"><mat-icon>{{ s.icon || 'design_services' }}</mat-icon></span>
            <h3>{{ s.title }}</h3>
            @if (s.short_description) { <p>{{ s.short_description }}</p> }
          </article>
        }
      </div>
    </div>
  `,
  styles: `
    .grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(260px, 1fr)); gap: 18px; }
    .card { padding: 28px; position: relative; overflow: hidden; transition: transform .25s, box-shadow .25s, border-color .25s; }
    .card::after { content: ''; position: absolute; inset: auto 0 0 0; height: 3px; background: linear-gradient(90deg, var(--tpl-primary), var(--tpl-secondary)); transform: scaleX(0); transform-origin: left; transition: transform .35s; }
    .card:hover { transform: translateY(-4px); box-shadow: 0 24px 44px -30px rgba(0,0,0,.4); }
    .card:hover::after { transform: scaleX(1); }
    img { width: calc(100% + 56px); margin: -28px -28px 20px; aspect-ratio: 16/9; object-fit: cover; max-width: none; }
    .icon { display: grid; place-items: center; width: 52px; height: 52px; border-radius: calc(var(--tpl-radius) * .8); background: var(--tpl-primary-soft); color: var(--tpl-primary); margin-bottom: 18px; }
    h3 { font-size: 1.15rem; }
    p { color: var(--tpl-muted); margin-top: 10px !important; line-height: 1.7; }
  `,
})
export class Services {
  site = inject(SiteService);
  readonly services = computed(() => this.site.content().services);
}
