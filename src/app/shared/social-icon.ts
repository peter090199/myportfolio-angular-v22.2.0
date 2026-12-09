import { Component, computed, input } from '@angular/core';
import { MatIconModule } from '@angular/material/icon';

/** Small brand-agnostic icon for social links: uses a Material Symbol when given, otherwise initials. */
@Component({
  selector: 'app-social-icon',
  imports: [MatIconModule],
  template: `@if (symbol()) { <mat-icon>{{ symbol() }}</mat-icon> } @else { <span>{{ initials() }}</span> }`,
  styles: `:host { display: inline-grid; place-items: center; font: 700 12px/1 Inter, sans-serif; } .mat-icon { font-size: 18px; width: 18px; height: 18px; }`,
})
export class SocialIcon {
  readonly label = input<string>('');
  readonly icon = input<string | null | undefined>(null);

  readonly symbol = computed(() => {
    const i = (this.icon() || '').trim();
    if (i) return i;
    const l = this.label().toLowerCase();
    if (l.includes('mail')) return 'mail';
    if (l.includes('site') || l.includes('web')) return 'language';
    return '';
  });
  readonly initials = computed(() => {
    const l = this.label().toLowerCase();
    const known: Record<string, string> = { github: 'GH', linkedin: 'in', facebook: 'f', twitter: 'X', x: 'X', instagram: 'IG', youtube: 'YT', dribbble: 'Dr', behance: 'Bē' };
    return known[l] ?? this.label().slice(0, 2).toUpperCase();
  });
}
