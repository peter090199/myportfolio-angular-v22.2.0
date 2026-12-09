import { Component, computed, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { ApiService } from '../../core/api.service';
import { SiteService } from '../../core/site.service';
import { SocialIcon } from '../../shared/social-icon';

/** Contact section: info from settings, form posts to the rate-limited /public/contact endpoint. */
@Component({
  selector: 'app-contact',
  standalone: true,
  imports: [ReactiveFormsModule, MatFormFieldModule, MatInputModule, MatButtonModule, MatIconModule, MatProgressSpinnerModule, SocialIcon],
  templateUrl: './contact.html',
  styleUrl: './contact.scss',
})
export class Contact {
  private fb = inject(FormBuilder);
  private api = inject(ApiService);
  site = inject(SiteService);

  readonly s = computed(() => this.site.settings());
  readonly socials = computed(() => (this.s().social_links ?? []).filter(l => l?.url));
  readonly tel = computed(() => (this.s().contact_phone || '').replace(/[^\d+]/g, ''));
  readonly sending = signal(false);
  readonly sent = signal<string | null>(null);
  readonly error = signal<string | null>(null);
  private startedAt = Date.now();

  form = this.fb.nonNullable.group({
    name: ['', [Validators.required, Validators.minLength(2), Validators.maxLength(120)]],
    email: ['', [Validators.required, Validators.email, Validators.maxLength(190)]],
    subject: ['', [Validators.maxLength(190)]],
    message: ['', [Validators.required, Validators.minLength(10), Validators.maxLength(5000)]],
    website: [''], // honeypot — hidden from humans
  });

  submit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    this.sending.set(true);
    this.error.set(null);
    this.api.post('public/contact', { ...this.form.getRawValue(), started_at: this.startedAt }).subscribe({
      next: r => {
        this.sent.set(r.message ?? 'Message sent.');
        this.form.reset();
        this.sending.set(false);
      },
      error: err => {
        this.error.set(ApiService.errorMessage(err, 'Your message could not be sent. Please try again.'));
        this.sending.set(false);
      },
    });
  }

  again(): void {
    this.sent.set(null);
    this.startedAt = Date.now();
  }
}
