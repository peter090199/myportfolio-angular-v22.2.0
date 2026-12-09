import { Component, computed, inject } from '@angular/core';
import { DatePipe } from '@angular/common';
import { MatIconModule } from '@angular/material/icon';
import { SiteService } from '../../core/site.service';

@Component({
  selector: 'app-experience',
  standalone: true,
  imports: [MatIconModule, DatePipe],
  styleUrl: './experience.scss',
  templateUrl: './experience.html',
})
export class Experience {
  site = inject(SiteService);
  readonly items = computed(() => this.site.content().experiences);
}
