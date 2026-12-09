import { Component, ElementRef, computed, effect, inject, signal, viewChild } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatTooltipModule } from '@angular/material/tooltip';
import { AskPedsAiService, ChatLink } from '../../services/ai/askpeds-ai.service';
import { SiteService } from '../../core/site.service';
import { internal } from '../../public/menu-link';

/** Floating AskPeds AI widget, present on every public page. */
@Component({
  imports: [FormsModule, MatButtonModule, MatIconModule, MatTooltipModule],
  selector: 'app-chatbot-component',
  styleUrl: './chatbot-component.scss',
  templateUrl: './chatbot-component.html',
})
export class ChatbotComponent {
  chat = inject(AskPedsAiService);
  private site = inject(SiteService);
  private router = inject(Router);

  readonly userInput = signal('');
  readonly cfg = computed(() => this.site.askpeds());
  readonly suggestions = computed(() => this.cfg()?.suggested_questions ?? []);
  readonly lastRelated = computed(() => {
    const msgs = this.chat.messages();
    const last = msgs[msgs.length - 1];
    return last?.role === 'bot' ? last.related ?? [] : [];
  });

  private scroller = viewChild<ElementRef<HTMLDivElement>>('scroller');
  private inputEl = viewChild<ElementRef<HTMLInputElement>>('input');

  constructor() {
    effect(() => {
      this.chat.messages();
      this.chat.loading();
      const el = this.scroller()?.nativeElement;
      if (el) queueMicrotask(() => el.scrollTo({ top: el.scrollHeight, behavior: 'smooth' }));
    });
    effect(() => {
      if (this.chat.isOpen()) queueMicrotask(() => this.inputEl()?.nativeElement.focus());
    });
  }

  toggleChat(): void {
    this.chat.isOpen.update(open => !open);
  }

  send(): void {
    const text = this.userInput().trim();
    if (!text || this.chat.loading()) return;
    this.userInput.set('');
    this.chat.sendMessage(text);
  }

  sendSuggestion(question: string): void {
    this.chat.sendMessage(question);
  }

  follow(link: ChatLink, event: MouseEvent): void {
    const l = internal(link.route);
    if (l.kind === 'internal') {
      event.preventDefault();
      this.router.navigate([l.path], { fragment: l.fragment, queryParams: l.query }).then(() => {
        if (l.fragment) setTimeout(() => document.getElementById(l.fragment!)?.scrollIntoView({ behavior: 'smooth' }), 80);
      });
      if (window.innerWidth < 640) this.chat.isOpen.set(false);
    }
  }

  onKeydown(event: KeyboardEvent): void {
    if (event.key === 'Enter' && !event.shiftKey) {
      event.preventDefault();
      this.send();
    } else if (event.key === 'Escape') {
      this.chat.isOpen.set(false);
    }
  }
}
