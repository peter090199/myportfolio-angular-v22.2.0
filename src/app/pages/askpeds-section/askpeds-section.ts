import { Component, computed, inject } from '@angular/core';
import { MatIconModule } from '@angular/material/icon';
import { SiteService } from '../../core/site.service';
import { AskPedsAiService } from '../../services/ai/askpeds-ai.service';

/** Landing-page section introducing AskPeds AI (opens the floating widget). */
@Component({
  selector: 'app-askpeds-section',
  imports: [MatIconModule],
  template: `
    <div class="p-container">
      <div class="panel reveal">
        <div class="copy">
          <span class="p-eyebrow">AskPeds AI</span>
          <h2 class="p-title">Have a question? Just ask.</h2>
          <p class="p-lead">AskPeds AI answers questions about skills, projects, experience and services — instantly, no sign-up needed.</p>
          <p class="note"><mat-icon>info</mat-icon>{{ cfg()?.disclaimer }}</p>
        </div>
        <div class="asks">
          @for (q of questions(); track q) {
            <button type="button" class="ask" (click)="ai.ask(q)"><mat-icon>chat_bubble</mat-icon><span>{{ q }}</span><mat-icon class="go">arrow_forward</mat-icon></button>
          }
          <button type="button" class="p-btn" (click)="ai.openWidget()"><mat-icon>smart_toy</mat-icon> Open AskPeds AI</button>
        </div>
      </div>
    </div>
  `,
  styles: `
    .panel { display: grid; grid-template-columns: 1.1fr .9fr; gap: 40px; align-items: center; padding: clamp(28px, 5vw, 56px);
      border-radius: calc(var(--tpl-radius) * 1.6); border: 1px solid var(--tpl-border);
      background: radial-gradient(80% 120% at 100% 0%, var(--tpl-primary-soft), transparent 60%), var(--tpl-bg); }
    @media (max-width: 860px) { .panel { grid-template-columns: 1fr; } }
    .note { display: flex; gap: 8px; align-items: flex-start; margin-top: 18px !important; font-size: .85rem; color: var(--tpl-muted); max-width: 560px;
      .mat-icon { font-size: 18px; width: 18px; height: 18px; flex-shrink: 0; } }
    .asks { display: grid; gap: 10px; }
    .ask { display: flex; align-items: center; gap: 12px; padding: 14px 16px; border: 1px solid var(--tpl-border); border-radius: var(--tpl-radius);
      background: var(--tpl-bg); color: var(--tpl-text); cursor: pointer; text-align: left; font: 500 .95rem var(--tpl-font-body); transition: all .2s;
      .mat-icon { color: var(--tpl-primary); font-size: 20px; width: 20px; height: 20px; }
      .go { margin-left: auto; opacity: 0; transition: all .2s; }
      &:hover { border-color: var(--tpl-primary); transform: translateX(4px); .go { opacity: 1; } } }
    .p-btn { margin-top: 6px; justify-self: start; }
  `,
})
export class AskPedsSection {
  site = inject(SiteService);
  ai = inject(AskPedsAiService);
  readonly cfg = computed(() => this.site.askpeds());
  readonly questions = computed(() => (this.cfg()?.suggested_questions ?? []).slice(0, 4));
}
