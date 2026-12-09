import { Component, ElementRef, OnDestroy, afterNextRender, computed, effect, inject, input, signal, viewChild } from '@angular/core';
import { DomSanitizer, SafeResourceUrl } from '@angular/platform-browser';
import { TemplateConfig } from '../../core/models';
import { DEVICE_WIDTH, Device } from './template-types';

/**
 * Scaled iframe of the real public site rendered by /preview/:key (admin-only route).
 * Unsaved config changes are pushed in with postMessage — nothing is public until published.
 */
@Component({
  selector: 'app-preview-frame',
  template: `
    <div class="stage" #stage>
      <div class="device" [attr.data-device]="device()" [style.width.px]="width() * scale()" [style.height.px]="frameHeight() * scale()">
        <iframe #frame [src]="src()" title="Template preview" [style.width.px]="width()" [style.height.px]="frameHeight()" [style.transform]="'scale(' + scale() + ')'" (load)="push()"></iframe>
      </div>
    </div>
  `,
  styles: `
    :host { display: block; height: 100%; }
    .stage { height: 100%; display: grid; place-items: start center; overflow: auto; padding: 16px; background:
      radial-gradient(circle at 1px 1px, var(--mat-sys-outline-variant) 1px, transparent 0) 0 0 / 18px 18px, var(--mat-sys-surface-container); border-radius: 16px; }
    .device { position: relative; border-radius: 14px; overflow: hidden; background: #fff; box-shadow: 0 20px 50px -20px rgba(0,0,0,.35), 0 0 0 1px rgba(0,0,0,.06); transition: width .3s, height .3s; }
    .device[data-device='mobile'], .device[data-device='tablet'] { border: 8px solid #111827; border-radius: 28px; }
    iframe { border: 0; transform-origin: 0 0; display: block; background: #fff; }
  `,
})
export class PreviewFrame implements OnDestroy {
  readonly templateKey = input.required<string>();
  readonly config = input<TemplateConfig | null>(null);
  readonly device = input<Device>('desktop');
  readonly extraQuery = input<string>('');

  private sanitizer = inject(DomSanitizer);
  private stage = viewChild.required<ElementRef<HTMLDivElement>>('stage');
  private frame = viewChild.required<ElementRef<HTMLIFrameElement>>('frame');
  private stageSize = signal({ w: 1000, h: 700 });
  private ro?: ResizeObserver;

  readonly width = computed(() => DEVICE_WIDTH[this.device()]);
  readonly frameHeight = computed(() => (this.device() === 'desktop' ? Math.max(760, Math.round(this.stageSize().h / this.scale() - 40)) : this.device() === 'tablet' ? 1100 : 780));
  readonly scale = computed(() => Math.min(1, (this.stageSize().w - 40) / this.width()));
  readonly src = computed<SafeResourceUrl>(() =>
    // Same-origin internal route; key is a validated template identifier.
    this.sanitizer.bypassSecurityTrustResourceUrl(`/preview/${encodeURIComponent(this.templateKey())}${this.extraQuery() ? '?' + this.extraQuery() : ''}`));

  private onMessage = (e: MessageEvent) => {
    if (e.origin === window.location.origin && e.data?.type === 'tpl-preview-ready') this.push();
  };

  constructor() {
    afterNextRender(() => {
      this.ro = new ResizeObserver(([entry]) => this.stageSize.set({ w: entry.contentRect.width, h: entry.contentRect.height }));
      this.ro.observe(this.stage().nativeElement);
      window.addEventListener('message', this.onMessage);
    });
    effect(() => {
      this.config();
      this.push();
    });
  }

  push(): void {
    const cfg = this.config();
    const win = this.frame()?.nativeElement.contentWindow;
    if (cfg && win) win.postMessage({ type: 'tpl-preview', key: this.templateKey(), config: cfg }, window.location.origin);
  }

  ngOnDestroy(): void {
    this.ro?.disconnect();
    window.removeEventListener('message', this.onMessage);
  }
}
