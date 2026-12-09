import { Component, HostListener, inject, signal } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogModule } from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';

/** Full-size image viewer for project galleries (keyboard: ← → Esc). */
@Component({
  selector: 'app-lightbox',
  imports: [MatDialogModule, MatButtonModule, MatIconModule],
  template: `
    @let img = data.images[index()];
    <figure>
      <img [src]="img.url" [alt]="img.caption || 'Project image'" />
      @if (img.caption) { <figcaption>{{ img.caption }}</figcaption> }
    </figure>
    <div class="bar">
      <button mat-icon-button (click)="step(-1)" [disabled]="data.images.length < 2" aria-label="Previous"><mat-icon>chevron_left</mat-icon></button>
      <span>{{ index() + 1 }} / {{ data.images.length }}</span>
      <button mat-icon-button (click)="step(1)" [disabled]="data.images.length < 2" aria-label="Next"><mat-icon>chevron_right</mat-icon></button>
      <button mat-icon-button mat-dialog-close aria-label="Close"><mat-icon>close</mat-icon></button>
    </div>
  `,
  styles: `
    figure { margin: 0; } img { max-width: 90vw; max-height: 78vh; object-fit: contain; display: block; margin: 0 auto; }
    figcaption { text-align: center; padding: 10px; opacity: .75; }
    .bar { display: flex; align-items: center; justify-content: center; gap: 8px; padding: 6px; }
  `,
})
export class Lightbox {
  data = inject<{ images: { url: string; caption: string | null }[]; index: number }>(MAT_DIALOG_DATA);
  index = signal(this.data.index);

  @HostListener('document:keydown', ['$event'])
  onKey(e: KeyboardEvent): void {
    if (e.key === 'ArrowLeft') this.step(-1);
    if (e.key === 'ArrowRight') this.step(1);
  }

  step(d: number): void {
    const n = this.data.images.length;
    this.index.update(i => (i + d + n) % n);
  }
}
