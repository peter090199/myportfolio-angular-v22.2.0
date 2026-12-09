import { Component, ViewChild, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { MatMenu, MatMenuModule } from '@angular/material/menu';
import { MatIconModule } from '@angular/material/icon';
import { MenuItem } from '../../core/models';
import { resolveLink } from '../../public/menu-link';

/** Recursive Material menu for nested submenus (any depth the backend allows). */
@Component({
  selector: 'app-nav-submenu',
  exportAs: 'navSubmenu',
  imports: [MatMenuModule, MatIconModule, RouterLink, NavSubmenu],
  template: `
    <mat-menu #menu="matMenu" class="nav-dropdown" xPosition="after">
      @for (c of items(); track c.id) {
        @let link = resolve(c);
        @if (c.children.length) {
          <button mat-menu-item [matMenuTriggerFor]="sub.menu" [class.is-hidden]="c.record_status === 0">
            @if (c.icon) { <mat-icon>{{ c.icon }}</mat-icon> }
            <span>{{ c.label || c.menu_name }}</span>
          </button>
          <app-nav-submenu #sub="navSubmenu" [items]="c.children" />
        } @else if (link.kind === 'external') {
          <a mat-menu-item [href]="link.href" [attr.target]="link.newTab ? '_blank' : null" rel="noopener noreferrer" [class.is-hidden]="c.record_status === 0">
            @if (c.icon) { <mat-icon>{{ c.icon }}</mat-icon> }
            <span class="item-text"><span>{{ c.label || c.menu_name }}</span>@if (c.short_description) {<small>{{ c.short_description }}</small>}</span>
            <mat-icon class="ext">north_east</mat-icon>
          </a>
        } @else if (link.kind === 'internal') {
          <a mat-menu-item [routerLink]="link.path" [fragment]="link.fragment" [queryParams]="link.query" [attr.target]="link.newTab ? '_blank' : null" [class.is-hidden]="c.record_status === 0">
            @if (c.icon) { <mat-icon>{{ c.icon }}</mat-icon> }
            <span class="item-text"><span>{{ c.label || c.menu_name }}</span>@if (c.short_description) {<small>{{ c.short_description }}</small>}</span>
          </a>
        }
      }
    </mat-menu>
  `,
})
export class NavSubmenu {
  readonly items = input.required<MenuItem[]>();
  @ViewChild('menu', { static: true }) menu!: MatMenu;
  resolve = resolveLink;
}
