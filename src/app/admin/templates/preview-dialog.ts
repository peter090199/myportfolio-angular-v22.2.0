import { Component, inject, signal } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogModule } from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';
import { MatButtonToggleModule } from '@angular/material/button-toggle';
import { MatIconModule } from '@angular/material/icon';
import { RouterLink } from '@angular/router';
import { PreviewFrame } from './preview-frame';
import { Device } from './template-types';

export interface PreviewDialogData { key: string; name: string; query?: string; customize?: boolean; }

@Component({
  selector: 'app-preview-dialog',
  imports: [MatDialogModule, MatButtonModule, MatButtonToggleModule, MatIconModule, RouterLink, PreviewFrame],
  template: `
    <div class="head">
      <h2>{{ data.name }} <small>preview</small></h2>
      <mat-button-toggle-group [value]="device()" (change)="device.set($event.value)" hideSingleSelectionIndicator aria-label="Device">
        <mat-button-toggle value="desktop"><mat-icon>desktop_windows</mat-icon></mat-button-toggle>
        <mat-button-toggle value="tablet"><mat-icon>tablet_mac</mat-icon></mat-button-toggle>
        <mat-button-toggle value="mobile"><mat-icon>smartphone</mat-icon></mat-button-toggle>
      </mat-button-toggle-group>
      <span class="spacer"></span>
      @if (data.customize !== false) { <a mat-flat-button [routerLink]="['/admin/templates', data.key]" mat-dialog-close><mat-icon>tune</mat-icon>Customize</a> }
      <button mat-icon-button mat-dialog-close aria-label="Close"><mat-icon>close</mat-icon></button>
    </div>
    <div class="body"><app-preview-frame [templateKey]="data.key" [device]="device()" [extraQuery]="data.query || ''" /></div>
  `,
  styles: `
    :host { display: flex; flex-direction: column; height: 90vh; }
    .head { display: flex; align-items: center; gap: 12px; padding: 12px 16px; border-bottom: 1px solid var(--mat-sys-outline-variant);
      h2 { margin: 0; font: 600 1.1rem Inter, sans-serif; small { color: var(--mat-sys-on-surface-variant); font-weight: 400; } } }
    .body { flex: 1; padding: 12px; min-height: 0; }
  `,
})
export class PreviewDialog {
  data = inject<PreviewDialogData>(MAT_DIALOG_DATA);
  readonly device = signal<Device>('desktop');
}
