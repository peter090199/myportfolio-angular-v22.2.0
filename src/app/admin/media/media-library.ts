import { Component, OnInit, inject, signal } from '@angular/core';
import { DatePipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Clipboard } from '@angular/cdk/clipboard';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { MatPaginatorModule, PageEvent } from '@angular/material/paginator';
import { MatTooltipModule } from '@angular/material/tooltip';
import { ApiService } from '../../core/api.service';
import { MediaItem, PageMeta } from '../../core/models';
import { Notify } from '../shared/notify';
import { MediaUploader } from '../shared/media-uploader';

@Component({
  selector: 'app-media-library',
  imports: [DatePipe, FormsModule, MatButtonModule, MatIconModule, MatFormFieldModule, MatInputModule, MatSelectModule, MatProgressBarModule, MatPaginatorModule, MatTooltipModule],
  templateUrl: './media-library.html',
  styleUrl: './media-library.scss',
})
export class MediaLibrary implements OnInit {
  private api = inject(ApiService);
  private notify = inject(Notify);
  private uploader = inject(MediaUploader);
  private clipboard = inject(Clipboard);

  readonly items = signal<MediaItem[]>([]);
  readonly meta = signal<PageMeta | null>(null);
  readonly categories = signal<string[]>([]);
  readonly category = signal('');
  readonly uploadCategory = signal('general');
  readonly search = signal('');
  readonly busy = signal(false);
  readonly dragging = signal(false);
  readonly selected = signal<MediaItem | null>(null);
  alt = '';
  cat = '';

  ngOnInit(): void {
    this.api.get<string[]>('admin/media/categories').subscribe(c => this.categories.set(c));
    this.load(1);
  }

  load(page = this.meta()?.current_page ?? 1): void {
    this.busy.set(true);
    this.api.page<MediaItem>('admin/media', { page, per_page: 30, category: this.category(), search: this.search() }).subscribe({
      next: r => { this.items.set(r.data); this.meta.set(r.meta); this.busy.set(false); },
      error: e => { this.busy.set(false); this.notify.error(e); },
    });
  }

  onPage(e: PageEvent): void { this.load(e.pageIndex + 1); }

  async upload(files: FileList | File[] | null): Promise<void> {
    if (!files || !files.length) return;
    this.busy.set(true);
    await this.uploader.uploadMany(Array.from(files), this.uploadCategory());
    this.busy.set(false);
    this.load(1);
  }

  onDrop(e: DragEvent): void {
    e.preventDefault();
    this.dragging.set(false);
    this.upload(e.dataTransfer?.files ?? null);
  }

  select(m: MediaItem): void {
    this.selected.set(m);
    this.alt = m.alt_text ?? '';
    this.cat = m.category;
  }

  saveMeta(): void {
    const m = this.selected();
    if (!m) return;
    this.api.put<MediaItem>(`admin/media/${m.id}`, { alt_text: this.alt || null, category: this.cat }).subscribe({
      next: r => { this.notify.ok(r.message); this.selected.set(r.data); this.load(); },
      error: e => this.notify.error(e),
    });
  }

  async replace(files: FileList | null): Promise<void> {
    const m = this.selected();
    if (!m || !files?.length) return;
    this.busy.set(true);
    const updated = await this.uploader.replace(m.id, files[0]);
    this.busy.set(false);
    if (updated) { this.notify.ok('Image replaced. Everything using it now shows the new file.'); this.selected.set(updated); this.load(); }
  }

  async remove(): Promise<void> {
    const m = this.selected();
    if (!m) return;
    if (!(await this.notify.confirm({ title: 'Delete image?', message: `“${m.original_name}” will be permanently deleted. Any project, client or page still using it will show no image.`, confirm: 'Delete', danger: true }))) return;
    this.api.delete(`admin/media/${m.id}`).subscribe({
      next: r => { this.notify.ok(r.message); this.selected.set(null); this.load(); },
      error: e => this.notify.error(e),
    });
  }

  copy(url: string): void {
    this.clipboard.copy(url);
    this.notify.ok('URL copied.');
  }

  size(bytes: number): string {
    return bytes > 1048576 ? `${(bytes / 1048576).toFixed(1)} MB` : `${Math.round(bytes / 1024)} KB`;
  }
}
