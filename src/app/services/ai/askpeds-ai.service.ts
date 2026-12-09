import { Injectable, inject, signal } from '@angular/core';
import { firstValueFrom } from 'rxjs';
import { ApiService } from '../../core/api.service';

export interface ChatLink { label: string; route: string; }
export interface ChatMessage {
  role: 'user' | 'bot';
  text: string;
  links?: ChatLink[];
  related?: string[];
  answered?: boolean;
  at: number;
}
interface ChatReply { reply: string; intent: string | null; confidence: number; answered: boolean; links: ChatLink[]; related_questions: string[]; }

const HISTORY_KEY = 'askpeds_history';
const SESSION_KEY = 'askpeds_session';

/**
 * Frontend client for AskPeds AI (custom rule-based assistant on the backend:
 * AskPedsAiService + AskPedsIntentService + AskPedsKnowledgeService).
 * Session-based: history lives in sessionStorage and ends with the tab. No account needed.
 */
@Injectable({ providedIn: 'root' })
export class AskPedsAiService {
  private api = inject(ApiService);

  readonly messages = signal<ChatMessage[]>(this.readHistory());
  readonly loading = signal(false);
  readonly error = signal<string | null>(null);
  readonly isOpen = signal(false);

  openWidget(): void {
    this.isOpen.set(true);
  }

  /** Open the widget and ask a question (used by the landing section). */
  ask(question: string): void {
    this.isOpen.set(true);
    this.sendMessage(question);
  }

  async sendMessage(text: string): Promise<void> {
    const message = text.trim().slice(0, 500);
    if (!message || this.loading()) return;
    this.error.set(null);
    this.push({ role: 'user', text: message, at: Date.now() });
    this.loading.set(true);

    const started = Date.now();
    try {
      const r = await firstValueFrom(this.api.post<ChatReply>('public/askpeds/chat', { message, session_id: this.sessionId() }));
      // Short natural "typing" pause so instant answers don't feel abrupt.
      const wait = Math.max(0, 450 + Math.min(r.data.reply.length * 4, 700) - (Date.now() - started));
      await new Promise(res => setTimeout(res, wait));
      this.push({ role: 'bot', text: r.data.reply, links: r.data.links, related: r.data.related_questions, answered: r.data.answered, at: Date.now() });
    } catch (err) {
      this.error.set(ApiService.errorMessage(err, 'AskPeds AI is unavailable right now.'));
    } finally {
      this.loading.set(false);
    }
  }

  clearChat(): void {
    this.messages.set([]);
    this.error.set(null);
    sessionStorage.removeItem(HISTORY_KEY);
    sessionStorage.removeItem(SESSION_KEY); // new conversation context on the server too
  }

  private push(m: ChatMessage): void {
    this.messages.update(list => [...list, m].slice(-60));
    try { sessionStorage.setItem(HISTORY_KEY, JSON.stringify(this.messages())); } catch { /* ignore quota */ }
  }

  private sessionId(): string {
    let id = sessionStorage.getItem(SESSION_KEY);
    if (!id) {
      id = (crypto.randomUUID?.() ?? `${Date.now()}-${Math.random().toString(16).slice(2)}-${Math.random().toString(16).slice(2)}`).replace(/[^A-Za-z0-9-]/g, '');
      sessionStorage.setItem(SESSION_KEY, id);
    }
    return id;
  }

  private readHistory(): ChatMessage[] {
    try {
      return JSON.parse(sessionStorage.getItem(HISTORY_KEY) || '[]');
    } catch {
      return [];
    }
  }
}
