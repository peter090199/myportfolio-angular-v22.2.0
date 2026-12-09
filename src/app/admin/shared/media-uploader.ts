import { Injectable, inject } from '@angular/core';
import { firstValueFrom } from 'rxjs';
import { ApiService } from '../../core/api.service';
import { MediaItem } from '../../core/models';
import { Notify } from './notify';

const MAX_MB = 5;
const TYPES = ['image/jpeg', 'image/png', 'image/webp'];

/** Client-side pre-checks (the backend re-validates type, content and size). */
@Injectable({ providedIn: 'root' })
export class MediaUploader {
  private api = inject(ApiService);
  private notify = inject(Notify);

  async uploadMany(files: File[], category: string): Promise<MediaItem[]> {
    const done: MediaItem[] = [];
    for (const file of files) {
      if (!TYPES.includes(file.type)) {
        this.notify.error(null, `${file.name}: only JPG, PNG and WEBP images are allowed.`);
        continue;
      }
      if (file.size > MAX_MB * 1024 * 1024) {
        this.notify.error(null, `${file.name}: larger than ${MAX_MB} MB.`);
        continue;
      }
      const body = new FormData();
      body.append('file', file);
      body.append('category', category);
      try {
        const r = await firstValueFrom(this.api.post<MediaItem>('admin/media', body));
        done.push(r.data);
      } catch (e) {
        this.notify.error(e, `${file.name} could not be uploaded.`);
      }
    }
    if (done.length) this.notify.ok(`${done.length} image${done.length > 1 ? 's' : ''} uploaded.`);
    return done;
  }

  async replace(id: number, file: File): Promise<MediaItem | null> {
    const body = new FormData();
    body.append('file', file);
    try {
      return (await firstValueFrom(this.api.post<MediaItem>(`admin/media/${id}/replace`, body))).data;
    } catch (e) {
      this.notify.error(e);
      return null;
    }
  }
}
