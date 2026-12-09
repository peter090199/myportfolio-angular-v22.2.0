import { ChangeDetectorRef, Component, inject, input } from '@angular/core';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatDialog } from '@angular/material/dialog';
import { MatTooltipModule } from '@angular/material/tooltip';
import { ApiService } from '../../core/api.service';
import { MediaItem } from '../../core/models';
import { MediaPicker } from './media-picker';

/** Image picker bound to a FormControl holding a media path (or http/site-relative URL). */
@Component({
  selector: 'app-image-field',
  imports: [ReactiveFormsModule, MatButtonModule, MatIconModule, MatTooltipModule],
  template: `
    <div class="wrap">
      <span class="label">{{ label() }}</span>
      <div class="box">
        @if (api.media(control().value); as src) {
          <img [src]="src" [alt]="label()" />
        } @else {
          <div class="ph"><mat-icon>image</mat-icon></div>
        }
        <div class="actions">
          <button mat-stroked-button type="button" (click)="pick()"><mat-icon>photo_library</mat-icon>{{ control().value ? 'Change' : 'Choose' }}</button>
          @if (control().value) {
            <button mat-icon-button type="button" (click)="control().setValue(null); control().markAsDirty()" matTooltip="Remove image" aria-label="Remove image"><mat-icon>delete</mat-icon></button>
          }
        </div>
      </div>
      @if (hint()) { <small class="hint">{{ hint() }}</small> }
    </div>
  `,
  styles: `
    .wrap { display: grid; gap: 6px; margin-bottom: 18px; }
    .label { font-size: 12px; color: var(--mat-sys-on-surface-variant); }
    .box { display: flex; gap: 14px; align-items: center; padding: 10px; border: 1px dashed var(--mat-sys-outline-variant); border-radius: 12px; }
    img, .ph { width: 88px; height: 66px; border-radius: 8px; object-fit: cover; background: var(--mat-sys-surface-container); flex-shrink: 0; }
    .ph { display: grid; place-items: center; color: var(--mat-sys-on-surface-variant); }
    .actions { display: flex; gap: 4px; align-items: center; flex-wrap: wrap; }
    .hint { color: var(--mat-sys-on-surface-variant); font-size: 12px; }
  `,
})
export class ImageField {
  readonly control = input.required<FormControl<string | null>>();
  readonly label = input('Image');
  readonly hint = input<string | undefined>();
  readonly category = input<string | undefined>();
  api = inject(ApiService);
  private dialog = inject(MatDialog);
  private cdr = inject(ChangeDetectorRef);

  pick(): void {
    this.dialog.open(MediaPicker, { data: { multiple: false, category: this.category() }, width: '900px', maxWidth: '96vw' })
      .afterClosed().subscribe((items?: MediaItem[]) => {
        if (items?.length) {
          this.control().setValue(items[0].path);
          this.control().markAsDirty();
          this.cdr.markForCheck();
        }
      });
  }
}
