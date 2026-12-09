import { ChangeDetectorRef, Component, OnInit, inject, input, signal } from '@angular/core';
import { FormArray, FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { CdkDragDrop, DragDropModule, moveItemInArray } from '@angular/cdk/drag-drop';
import { COMMA, ENTER } from '@angular/cdk/keycodes';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatSlideToggleModule } from '@angular/material/slide-toggle';
import { MatChipInputEvent, MatChipsModule } from '@angular/material/chips';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatDialog } from '@angular/material/dialog';
import { forkJoin } from 'rxjs';
import { ApiService } from '../../core/api.service';
import { MediaItem } from '../../core/models';
import { FieldDef, FieldOption, buildForm } from './field-defs';
import { ImageField } from './image-field';
import { MediaPicker } from './media-picker';

/** Renders Material inputs for a FieldDef[] bound to a FormGroup built by buildForm(). */
@Component({
  selector: 'app-dynamic-form',
  imports: [ReactiveFormsModule, DragDropModule, MatFormFieldModule, MatInputModule, MatSelectModule, MatSlideToggleModule, MatChipsModule, MatIconModule, MatButtonModule, ImageField],
  template: `
    <div class="form-grid" [formGroup]="form()">
      @for (f of fields(); track f.key) {
        <div [class.span-2]="f.span === 2 || wide(f)">
          @switch (f.type) {
            @case ('textarea') {
              <mat-form-field class="w-100">
                <mat-label>{{ f.label }}</mat-label>
                <textarea matInput [formControlName]="f.key" [rows]="f.rows || 4" [attr.maxlength]="f.maxLength || null"></textarea>
                @if (f.hint) { <mat-hint>{{ f.hint }}</mat-hint> }
                <mat-error>{{ errorText(f) }}</mat-error>
              </mat-form-field>
            }
            @case ('toggle') {
              <mat-slide-toggle class="toggle" [formControlName]="f.key">{{ f.label }}</mat-slide-toggle>
              @if (f.hint) { <small class="hint">{{ f.hint }}</small> }
            }
            @case ('select') {
              <mat-form-field class="w-100">
                <mat-label>{{ f.label }}</mat-label>
                <mat-select [formControlName]="f.key">
                  @if (!f.required) { <mat-option [value]="null">— None —</mat-option> }
                  @for (o of opts()[f.key] ?? f.options ?? []; track $index) { <mat-option [value]="o.value">{{ o.label }}</mat-option> }
                </mat-select>
                @if (f.hint) { <mat-hint>{{ f.hint }}</mat-hint> }
                <mat-error>{{ errorText(f) }}</mat-error>
              </mat-form-field>
            }
            @case ('multiselect') {
              <mat-form-field class="w-100">
                <mat-label>{{ f.label }}</mat-label>
                <mat-select [formControlName]="f.key" multiple>
                  @for (o of opts()[f.key] ?? f.options ?? []; track $index) { <mat-option [value]="o.value">{{ o.label }}</mat-option> }
                </mat-select>
                @if (f.hint) { <mat-hint>{{ f.hint }}</mat-hint> }
              </mat-form-field>
            }
            @case ('tags') {
              <mat-form-field class="w-100">
                <mat-label>{{ f.label }}</mat-label>
                <mat-chip-grid #grid [formControlName]="f.key">
                  @for (t of ctrl(f.key).value || []; track t) {
                    <mat-chip-row [value]="t" (removed)="removeTag(f.key, t)">{{ t }}<button matChipRemove [attr.aria-label]="'Remove ' + t"><mat-icon>cancel</mat-icon></button></mat-chip-row>
                  }
                  <input [placeholder]="f.placeholder || 'Type and press Enter'" [matChipInputFor]="grid" [matChipInputSeparatorKeyCodes]="separators" (matChipInputTokenEnd)="addTag(f.key, $event)" />
                </mat-chip-grid>
                @if (f.hint) { <mat-hint>{{ f.hint }}</mat-hint> }
              </mat-form-field>
            }
            @case ('image') {
              <app-image-field [control]="ctrl(f.key)" [label]="f.label" [hint]="f.hint" [category]="f.mediaCategory" />
            }
            @case ('gallery') {
              <div class="block">
                <div class="block-head"><span>{{ f.label }}</span>
                  <button mat-stroked-button type="button" (click)="addImages(f)"><mat-icon>add_photo_alternate</mat-icon>Add images</button></div>
                <div class="gallery" cdkDropList cdkDropListOrientation="mixed" (cdkDropListDropped)="dropArray(f.key, $event)">
                  @for (g of arr(f.key).controls; track g; let i = $index) {
                    <div class="g-item" cdkDrag [formGroup]="$any(g)">
                      <img [src]="api.media(g.value.path)" alt="" cdkDragHandle />
                      <input class="cap" formControlName="caption" placeholder="Caption" />
                      <button mat-icon-button type="button" class="rm" (click)="removeAt(f.key, i)" aria-label="Remove image"><mat-icon>close</mat-icon></button>
                    </div>
                  } @empty { <p class="hint">No images. Drag to reorder once added.</p> }
                </div>
              </div>
            }
            @case ('list') {
              <div class="block">
                <div class="block-head"><span>{{ f.label }}</span>
                  <button mat-stroked-button type="button" (click)="addItem(f)"><mat-icon>add</mat-icon>Add</button></div>
                <div cdkDropList (cdkDropListDropped)="dropArray(f.key, $event)">
                  @for (g of arr(f.key).controls; track g; let i = $index) {
                    <div class="l-item" cdkDrag [formGroup]="$any(g)">
                      <mat-icon class="drag-handle" cdkDragHandle>drag_indicator</mat-icon>
                      @for (sf of f.itemFields; track sf.key) {
                        <mat-form-field subscriptSizing="dynamic" class="grow">
                          <mat-label>{{ sf.label }}</mat-label>
                          <input matInput [formControlName]="sf.key" [placeholder]="sf.placeholder || ''" />
                        </mat-form-field>
                      }
                      <button mat-icon-button type="button" (click)="removeAt(f.key, i)" aria-label="Remove"><mat-icon>delete</mat-icon></button>
                    </div>
                  } @empty { <p class="hint">Nothing added yet.</p> }
                </div>
                @if (f.hint) { <small class="hint">{{ f.hint }}</small> }
              </div>
            }
            @case ('color') {
              <mat-form-field class="w-100">
                <mat-label>{{ f.label }}</mat-label>
                <input matInput [formControlName]="f.key" />
                <input matSuffix type="color" class="swatch" [value]="ctrl(f.key).value || '#000000'" (input)="ctrl(f.key).setValue($any($event.target).value)" />
              </mat-form-field>
            }
            @default {
              <mat-form-field class="w-100">
                <mat-label>{{ f.label }}</mat-label>
                <input matInput [formControlName]="f.key" [placeholder]="f.placeholder || ''"
                       [type]="f.type === 'number' ? 'number' : f.type === 'date' ? 'date' : f.type === 'email' ? 'email' : f.type === 'url' ? 'url' : 'text'"
                       [attr.min]="f.min ?? null" [attr.max]="f.max ?? null" [attr.maxlength]="f.maxLength || null" />
                @if (f.type === 'icon' && ctrl(f.key).value) { <mat-icon matSuffix>{{ ctrl(f.key).value }}</mat-icon> }
                @if (f.hint) { <mat-hint>{{ f.hint }}</mat-hint> }
                <mat-error>{{ errorText(f) }}</mat-error>
              </mat-form-field>
            }
          }
        </div>
      }
    </div>
  `,
  styles: `
    .toggle { margin: 8px 0 6px; display: block; }
    .hint { display: block; color: var(--mat-sys-on-surface-variant); font-size: 12px; margin-bottom: 12px; }
    .block { border: 1px solid var(--mat-sys-outline-variant); border-radius: 12px; padding: 12px; margin-bottom: 18px; }
    .block-head { display: flex; align-items: center; justify-content: space-between; margin-bottom: 10px; font-weight: 500; }
    .gallery { display: flex; flex-wrap: wrap; gap: 10px; }
    .g-item { position: relative; width: 150px; border: 1px solid var(--mat-sys-outline-variant); border-radius: 10px; overflow: hidden; background: var(--mat-sys-surface);
      img { width: 100%; aspect-ratio: 4/3; object-fit: cover; cursor: grab; }
      .cap { width: 100%; border: 0; border-top: 1px solid var(--mat-sys-outline-variant); padding: 6px 8px; font: 12px Inter, sans-serif; background: transparent; color: inherit; outline: none; }
      .rm { position: absolute; top: 2px; right: 2px; background: rgba(255,255,255,.85); transform: scale(.8); } }
    .l-item { display: flex; gap: 8px; align-items: center; padding: 6px 0; background: var(--mat-sys-surface); .grow { flex: 1; } }
    .swatch { width: 32px; height: 28px; border: 0; padding: 0; background: none; cursor: pointer; margin-right: 8px; }
  `,
})
export class DynamicForm implements OnInit {
  readonly fields = input.required<FieldDef[]>();
  readonly form = input.required<FormGroup>();
  api = inject(ApiService);
  private dialog = inject(MatDialog);
  private cdr = inject(ChangeDetectorRef);
  readonly opts = signal<Record<string, FieldOption[]>>({});
  readonly separators = [ENTER, COMMA];

  ngOnInit(): void {
    const remote = this.fields().filter(f => f.optionsFrom);
    if (!remote.length) return;
    forkJoin(remote.map(f => this.api.page<Record<string, unknown>>(f.optionsFrom!.endpoint, { per_page: 200 }))).subscribe(results => {
      const map: Record<string, FieldOption[]> = {};
      remote.forEach((f, i) => (map[f.key] = results[i].data.map(r => ({ value: r[f.optionsFrom!.value], label: String(r[f.optionsFrom!.label]) }))));
      this.opts.set(map);
    });
  }

  wide(f: FieldDef): boolean {
    return ['textarea', 'gallery', 'list', 'tags'].includes(f.type);
  }

  ctrl(key: string): FormControl {
    return this.form().get(key) as FormControl;
  }

  arr(key: string): FormArray {
    return this.form().get(key) as FormArray;
  }

  errorText(f: FieldDef): string {
    const c = this.ctrl(f.key);
    if (!c?.errors) return '';
    if (c.errors['required']) return `${f.label} is required.`;
    if (c.errors['pattern']) return 'Use a full URL starting with https://';
    if (c.errors['email']) return 'Enter a valid email address.';
    if (c.errors['maxlength']) return `Maximum ${f.maxLength} characters.`;
    if (c.errors['min'] || c.errors['max']) return `Must be between ${f.min ?? '…'} and ${f.max ?? '…'}.`;
    if (c.errors['server']) return c.errors['server'];
    return 'Invalid value.';
  }

  addTag(key: string, e: MatChipInputEvent): void {
    const v = (e.value || '').trim();
    const c = this.ctrl(key);
    if (v && !(c.value || []).includes(v)) c.setValue([...(c.value || []), v]);
    c.markAsDirty();
    e.chipInput.clear();
  }

  removeTag(key: string, t: string): void {
    const c = this.ctrl(key);
    c.setValue((c.value || []).filter((x: string) => x !== t));
    c.markAsDirty();
  }

  addImages(f: FieldDef): void {
    this.dialog.open(MediaPicker, { data: { multiple: true, category: f.mediaCategory }, width: '900px', maxWidth: '96vw' })
      .afterClosed().subscribe((items?: MediaItem[]) => {
        for (const m of items ?? []) {
          this.arr(f.key).push(new FormGroup({ path: new FormControl(m.path, Validators.required), caption: new FormControl(m.alt_text) }));
        }
        this.arr(f.key).markAsDirty();
        this.cdr.markForCheck();
      });
  }

  addItem(f: FieldDef): void {
    this.arr(f.key).push(buildForm(f.itemFields ?? []));
    this.arr(f.key).markAsDirty();
  }

  removeAt(key: string, i: number): void {
    this.arr(key).removeAt(i);
    this.arr(key).markAsDirty();
  }

  dropArray(key: string, e: CdkDragDrop<unknown>): void {
    const a = this.arr(key);
    const controls = [...a.controls];
    moveItemInArray(controls, e.previousIndex, e.currentIndex);
    controls.forEach((c, i) => a.setControl(i, c));
    a.markAsDirty();
  }
}
