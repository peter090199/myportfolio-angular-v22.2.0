import { Component, computed, inject, signal } from '@angular/core';
import { HttpErrorResponse } from '@angular/common/http';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { toSignal } from '@angular/core/rxjs-interop';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatSlideToggleModule } from '@angular/material/slide-toggle';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatTabsModule } from '@angular/material/tabs';
import { ApiService } from '../../core/api.service';
import { MenuItem } from '../../core/models';
import { Notify } from '../shared/notify';
import { ImageField } from '../shared/image-field';

export interface MenuDialogData { item: MenuItem | null; parentId: number | null; tree: MenuItem[]; }

@Component({
  selector: 'app-menu-dialog',
  imports: [ReactiveFormsModule, MatDialogModule, MatFormFieldModule, MatInputModule, MatSelectModule, MatSlideToggleModule, MatButtonModule, MatIconModule, MatTabsModule, ImageField],
  template: `
    <h2 mat-dialog-title>{{ data.item ? 'Edit menu' : 'New menu' }}</h2>
    <mat-dialog-content>
      <form [formGroup]="form" id="menu-form" (ngSubmit)="save()">
        <mat-tab-group animationDuration="150ms" mat-stretch-tabs="false">
          <mat-tab label="Link">
            <div class="form-grid pad">
              <mat-form-field><mat-label>Title</mat-label><input matInput formControlName="menu_name" maxlength="120" required /></mat-form-field>
              <mat-form-field><mat-label>Display label (optional)</mat-label><input matInput formControlName="label" maxlength="120" /></mat-form-field>
              <mat-form-field><mat-label>Link type</mat-label>
                <mat-select formControlName="link_type">
                  <mat-option value="normal">Internal link (route / section)</mat-option>
                  <mat-option value="dropdown">Dropdown (holds submenus)</mat-option>
                  <mat-option value="content_page">Content page</mat-option>
                  <mat-option value="project_listing">Project listing</mat-option>
                  <mat-option value="external">External link</mat-option>
                </mat-select>
              </mat-form-field>
              <mat-form-field><mat-label>Parent menu</mat-label>
                <mat-select formControlName="parent_id">
                  <mat-option [value]="null">— Top level —</mat-option>
                  @for (p of parents(); track p.id) { <mat-option [value]="p.id">{{ p.indent }}{{ p.name }}</mat-option> }
                </mat-select>
                <mat-hint>A menu can't be placed under itself or its own submenus.</mat-hint>
              </mat-form-field>
              @switch (type()) {
                @case ('normal') {
                  <mat-form-field class="span-2"><mat-label>Internal route</mat-label><input matInput formControlName="route" placeholder="/#projects  ·  /projects  ·  /projects/payroll-system" />
                    <mat-hint>Start with "/". Use "/#section" to scroll to a homepage section.</mat-hint></mat-form-field>
                }
                @case ('project_listing') {
                  <mat-form-field class="span-2"><mat-label>Listing route</mat-label><input matInput formControlName="route" placeholder="/projects  or  /projects?category=Web" /></mat-form-field>
                }
                @case ('external') {
                  <mat-form-field class="span-2"><mat-label>External URL</mat-label><input matInput formControlName="url" placeholder="https://…" /><mat-hint>Must start with https:// or http://</mat-hint></mat-form-field>
                }
                @case ('content_page') {
                  <mat-form-field class="span-2"><mat-label>Page slug</mat-label><input matInput formControlName="slug" placeholder="auto from title" /><mat-hint>Page URL: /page/{{ form.value.slug || 'your-slug' }}</mat-hint></mat-form-field>
                }
              }
              <mat-form-field><mat-label>Icon (Material Symbol)</mat-label><input matInput formControlName="icon" placeholder="home" />
                @if (form.value.icon) { <mat-icon matSuffix>{{ form.value.icon }}</mat-icon> }</mat-form-field>
              <div class="toggles">
                <mat-slide-toggle formControlName="visible">Visible on website</mat-slide-toggle>
                @if (type() !== 'dropdown') { <mat-slide-toggle formControlName="open_in_new_tab">Open in new tab</mat-slide-toggle> }
              </div>
            </div>
          </mat-tab>
          <mat-tab label="Content">
            <div class="form-grid pad">
              <mat-form-field class="span-2"><mat-label>Short description</mat-label><input matInput formControlName="short_description" maxlength="500" /><mat-hint>Shown under the label in dropdowns.</mat-hint></mat-form-field>
              <mat-form-field class="span-2"><mat-label>Detailed description</mat-label><textarea matInput rows="6" formControlName="description"></textarea><mat-hint>Body of content pages. Separate paragraphs with a blank line.</mat-hint></mat-form-field>
              <app-image-field [control]="$any(form.controls.image_path)" label="Image" category="menus" />
              <app-image-field [control]="$any(form.controls.banner_path)" label="Banner" category="menus" />
            </div>
          </mat-tab>
          <mat-tab label="SEO">
            <div class="form-grid pad">
              <mat-form-field class="span-2"><mat-label>SEO title</mat-label><input matInput formControlName="seo_title" maxlength="160" /></mat-form-field>
              <mat-form-field class="span-2"><mat-label>SEO description</mat-label><textarea matInput rows="3" formControlName="seo_description" maxlength="500"></textarea></mat-form-field>
            </div>
          </mat-tab>
        </mat-tab-group>
      </form>
      @if (error()) { <p class="err"><mat-icon>error</mat-icon>{{ error() }}</p> }
    </mat-dialog-content>
    <mat-dialog-actions align="end">
      <button mat-button mat-dialog-close type="button">Cancel</button>
      <button mat-flat-button type="submit" form="menu-form" [disabled]="busy()"><mat-icon>save</mat-icon>Save</button>
    </mat-dialog-actions>
  `,
  styles: `
    .pad { padding-top: 16px; }
    .toggles { display: flex; flex-direction: column; gap: 10px; justify-content: center; }
    .err { display: flex; gap: 8px; align-items: center; color: #b91c1c; }
  `,
})
export class MenuDialog {
  data = inject<MenuDialogData>(MAT_DIALOG_DATA);
  private ref = inject(MatDialogRef<MenuDialog>);
  private api = inject(ApiService);
  private notify = inject(Notify);
  readonly busy = signal(false);
  readonly error = signal<string | null>(null);

  private m = this.data.item;
  form = new FormGroup({
    menu_name: new FormControl(this.m?.menu_name ?? '', Validators.required),
    label: new FormControl(this.m?.label ?? null),
    link_type: new FormControl(this.m?.link_type ?? 'normal', { nonNullable: true }),
    parent_id: new FormControl<number | null>(this.m ? this.m.parent_id : this.data.parentId),
    route: new FormControl(this.m?.route ?? null),
    url: new FormControl(this.m?.url ?? null),
    slug: new FormControl(this.m?.slug ?? null),
    icon: new FormControl(this.m?.icon ?? null),
    open_in_new_tab: new FormControl(this.m?.open_in_new_tab ?? false),
    visible: new FormControl(this.m ? this.m.record_status === 1 : true),
    short_description: new FormControl(this.m?.short_description ?? null),
    description: new FormControl(this.m?.description ?? null),
    image_path: new FormControl(this.m?.image_path ?? null),
    banner_path: new FormControl(this.m?.banner_path ?? null),
    seo_title: new FormControl(this.m?.seo_title ?? null),
    seo_description: new FormControl(this.m?.seo_description ?? null),
  });
  readonly type = toSignal(this.form.controls.link_type.valueChanges, { initialValue: this.form.controls.link_type.value });

  /** Flattened tree minus this item and its descendants (prevents circular parents). */
  readonly parents = computed(() => {
    const out: { id: number; name: string; indent: string }[] = [];
    const walk = (items: MenuItem[], depth: number) => {
      for (const i of items) {
        if (this.m && i.id === this.m.id) continue; // skip self + subtree
        if (depth < 2) out.push({ id: i.id, name: i.label || i.menu_name, indent: '— '.repeat(depth) });
        walk(i.children, depth + 1);
      }
    };
    walk(this.data.tree, 0);
    return out;
  });

  save(): void {
    if (this.form.invalid) { this.form.markAllAsTouched(); return; }
    const v = this.form.getRawValue();
    const blank = (x: string | null) => (x && x.trim() ? x.trim() : null);
    const body = {
      ...v, label: blank(v.label), route: blank(v.route), url: blank(v.url), slug: blank(v.slug), icon: blank(v.icon),
      record_status: v.visible ? 1 : 0, visible: undefined,
    };
    this.busy.set(true);
    this.error.set(null);
    const req = this.m ? this.api.put(`admin/menus/${this.m.id}`, body) : this.api.post('admin/menus', body);
    req.subscribe({
      next: r => { this.notify.ok(r.message); this.ref.close(true); },
      error: (e: unknown) => {
        this.busy.set(false);
        if (e instanceof HttpErrorResponse && e.error?.errors) {
          for (const [k, msgs] of Object.entries(e.error.errors as Record<string, string[]>)) this.form.get(k)?.setErrors({ server: msgs[0] });
        }
        this.error.set(ApiService.errorMessage(e));
      },
    });
  }
}
