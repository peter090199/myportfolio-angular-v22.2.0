import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { MatPaginatorModule, PageEvent } from '@angular/material/paginator';
import { ApiService } from '../../core/api.service';
import { MediaItem, PageMeta } from '../../core/models';
import { Notify } from './notify';
import { MediaUploader } from './media-uploader';

export interface MediaPickerData { multiple?: boolean; category?: string; }

/** Choose image(s) from the media library, or upload new ones on the spot. */
@Component({
  selector: 'app-media-picker',
  imports: [MatDialogModule, MatButtonModule, MatIconModule, MatFormFieldModule, MatInputModule, MatSelectModule, MatProgressBarModule, MatPaginatorModule],
  template: `
    <h2 mat-dialog-title>Media library</h2>
    <mat-dialog-content>
      <div class="bar">
        <mat-form-field subscriptSizing="dynamic"><mat-label>Search</mat-label><input matInput (input)="search.set($any($event.target).value); load(1)" /></mat-form-field>
        <mat-form-field subscriptSizing="dynamic"><mat-label>Category</mat-label>
          <mat-select [value]="category()" (selectionChange)="category.set($event.value); load(1)">
            <mat-option value="">All</mat-option>
            @for (c of categories(); track c) { <mat-option [value]="c">{{ c }}</mat-option> }
          </mat-select>
        </mat-form-field>
        <span class="spacer"></span>
        <button mat-flat-button (click)="file.click()"><mat-icon>upload</mat-icon>Upload</button>
        <input #file type="file" hidden multiple accept="image/jpeg,image/png,image/webp" (change)="upload(file.files); file.value = ''" />
      </div>
      @if (busy()) { <mat-progress-bar mode="indeterminate" /> }
      <div class="grid">
        @for (m of items(); track m.id) {
          <button type="button" class="tile" [class.sel]="selected().has(m.id)" (click)="toggle(m)" [attr.aria-pressed]="selected().has(m.id)">
            <img [src]="m.thumbnail_url" [alt]="m.alt_text || m.original_name" loading="lazy" />
            <span class="name">{{ m.original_name }}</span>
            @if (selected().has(m.id)) { <mat-icon class="check">check_circle</mat-icon> }
          </button>
        } @empty {
          @if (!busy()) { <div class="empty-state"><mat-icon>image</mat-icon><p>No images yet — upload one.</p></div> }
        }
      </div>
      @if (meta() && meta()!.last_page > 1) {
        <mat-paginator [length]="meta()!.total" [pageSize]="meta()!.per_page" [pageIndex]="meta()!.current_page - 1" (page)="onPage($event)" hidePageSize />
      }
    </mat-dialog-content>
    <mat-dialog-actions align="end">
      <span class="muted">{{ selected().size }} selected</span>
      <button mat-button mat-dialog-close>Cancel</button>
      <button mat-flat-button [disabled]="!selected().size" (click)="done()">Use {{ data.multiple ? 'images' : 'image' }}</button>
    </mat-dialog-actions>
  `,
  styles: `
    .bar { display: flex; gap: 12px; align-items: center; flex-wrap: wrap; margin-bottom: 12px; }
    .grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(140px, 1fr)); gap: 12px; min-height: 200px; }
    .tile { position: relative; padding: 0; border: 2px solid var(--mat-sys-outline-variant); border-radius: 12px; overflow: hidden; cursor: pointer; background: var(--mat-sys-surface-container); text-align: left;
      img { width: 100%; aspect-ratio: 1; object-fit: cover; }
      .name { display: block; padding: 6px 8px; font-size: 12px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
      &.sel { border-color: var(--mat-sys-primary); box-shadow: 0 0 0 3px color-mix(in srgb, var(--mat-sys-primary) 25%, transparent); }
      .check { position: absolute; top: 6px; right: 6px; color: var(--mat-sys-primary); background: #fff; border-radius: 50%; } }
    .muted { margin-right: auto; }
  `,
})
export class MediaPicker implements OnInit {
  data = inject<MediaPickerData>(MAT_DIALOG_DATA);
  private ref = inject(MatDialogRef<MediaPicker, MediaItem[]>);
  private api = inject(ApiService);
  private notify = inject(Notify);
  private uploader = inject(MediaUploader);

  readonly items = signal<MediaItem[]>([]);
  readonly meta = signal<PageMeta | null>(null);
  readonly categories = signal<string[]>([]);
  readonly category = signal(this.data.category ?? '');
  readonly search = signal('');
  readonly busy = signal(false);
  private picked = signal<Map<number, MediaItem>>(new Map());
  readonly selected = computed(() => this.picked());

  ngOnInit(): void {
    this.api.get<string[]>('admin/media/categories').subscribe(c => this.categories.set(c));
    this.load(1);
  }

  load(page: number): void {
    this.busy.set(true);
    this.api.page<MediaItem>('admin/media', { page, per_page: 24, category: this.category(), search: this.search() }).subscribe({
      next: r => { this.items.set(r.data); this.meta.set(r.meta); this.busy.set(false); },
      error: e => { this.busy.set(false); this.notify.error(e); },
    });
  }

  onPage(e: PageEvent): void { this.load(e.pageIndex + 1); }

  toggle(m: MediaItem): void {
    this.picked.update(map => {
      const n = new Map(this.data.multiple ? map : []);
      n.has(m.id) ? n.delete(m.id) : n.set(m.id, m);
      return n;
    });
  }

  async upload(files: FileList | null): Promise<void> {
    if (!files?.length) return;
    this.busy.set(true);
    const uploaded = await this.uploader.uploadMany(Array.from(files), this.category() || this.data.category || 'general');
    this.busy.set(false);
    if (uploaded.length) {
      this.load(1);
      uploaded.forEach(u => this.toggle(u));
    }
  }

  done(): void {
    this.ref.close([...this.picked().values()]);
  }
}
