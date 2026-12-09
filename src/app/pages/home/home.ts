import { Component, OnDestroy, computed, effect, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { MatIconModule } from '@angular/material/icon';
import { SiteService } from '../../core/site.service';
import { internal } from '../../public/menu-link';

/** Hero section. Content from settings (Portfolio Content); layout from the template. */
@Component({
  selector: 'app-home',
  templateUrl: './home.html',
  styleUrl: './home.scss',
  imports: [RouterLink, MatIconModule],
})
export class Home implements OnDestroy {
  site = inject(SiteService);
  readonly s = computed(() => this.site.settings());
  readonly hero = computed(() => this.site.config()?.hero);
  readonly layout = computed(() => this.hero()?.layout ?? 'split');
  readonly phrases = computed(() => (this.s().hero_roles?.length ? this.s().hero_roles! : []));
  readonly cta = computed(() => internal(this.s().hero_primary_cta_link || '/#projects'));
  readonly showCode = computed(() => this.layout() === 'split' && this.hero()?.showCodeCard !== false);
  readonly stackLine = computed(() => (this.s().hero_stack ?? []).slice(0, 3).map(t => `'${t}'`).join(', '));
  readonly bg = computed(() => (this.layout() === 'image' ? this.hero()?.backgroundImage || this.s().about_image_url || null : null));

  typedText = signal('');

  private phraseIndex = 0;
  private charIndex = 0;
  private isDeleting = false;
  private timeoutId: ReturnType<typeof setTimeout> | undefined;

  constructor() {
    effect(() => {
      clearTimeout(this.timeoutId);
      this.phraseIndex = 0;
      this.charIndex = 0;
      this.isDeleting = false;
      if (this.phrases().length) this.type();
    });
  }

  ngOnDestroy(): void {
    clearTimeout(this.timeoutId);
  }

  private type(): void {
    const list = this.phrases();
    const currentPhrase = list[this.phraseIndex % list.length];
    this.charIndex += this.isDeleting ? -1 : 1;
    this.typedText.set(currentPhrase.substring(0, this.charIndex));

    let speed = this.isDeleting ? 30 : 60;
    if (!this.isDeleting && this.charIndex === currentPhrase.length) {
      speed = 1400;
      this.isDeleting = true;
    } else if (this.isDeleting && this.charIndex === 0) {
      this.isDeleting = false;
      this.phraseIndex = (this.phraseIndex + 1) % list.length;
      speed = 250;
    }
    this.timeoutId = setTimeout(() => this.type(), speed);
  }
}
