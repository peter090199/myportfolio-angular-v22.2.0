import { Component, computed, inject } from '@angular/core';
import { MatIconModule } from '@angular/material/icon';
import { SiteService } from '../../core/site.service';

@Component({
  selector: 'app-about',
  standalone: true,
  imports: [MatIconModule],
  templateUrl: './about.html',
  styleUrl: './about.scss',
})
export class About {
  site = inject(SiteService);
  readonly s = computed(() => this.site.settings());
  readonly paragraphs = computed(() => (this.s().about_body || '').split(/\n{2,}/).filter(Boolean));
  readonly icons = ['code_blocks', 'dns', 'lightbulb', 'rocket_launch', 'verified', 'handshake', 'insights', 'school'];
}
