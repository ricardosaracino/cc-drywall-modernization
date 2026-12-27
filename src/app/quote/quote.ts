import { HttpErrorResponse } from '@angular/common/http';
import {
  afterNextRender,
  Component,
  computed,
  DestroyRef,
  ElementRef,
  inject,
  input,
  signal,
  viewChild,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ActivatedRoute } from '@angular/router';
import { finalize } from 'rxjs';
import { services } from '../../content.json';
import { attachments, siteKey } from '../../generated.json';
import { allowedFiles, categories, inquiryText, trades, validFile } from '../../inquiry';
import { Page } from '../page-seo';
import { Intro } from '../shared/intro';
import { QuoteApi } from './quote-api';

interface Turnstile {
  render(
    element: HTMLElement,
    options: { sitekey: string; action: string; size: 'flexible'; 'error-callback': () => void },
  ): string;
  reset(id: string): void;
  remove(id: string): void;
}
declare global {
  interface Window {
    turnstile?: Turnstile;
  }
}
@Component({
  selector: 'app-quote',
  imports: [Intro],
  templateUrl: './quote.html',
  styleUrl: './quote.scss',
})
export class Quote {
  readonly page = input.required<Page>();
  readonly worker = computed(() => this.page().slug === 'worker-splashpage');
  private readonly requested = inject(ActivatedRoute).snapshot.queryParamMap.get('service');
  readonly selected = services.find((s) => s.slug === this.requested)?.name;
  readonly choices = computed(() => (this.worker() ? [...categories, 'Both'] : categories));
  readonly services = trades;
  readonly accept = allowedFiles.join(',');
  readonly configured = !!siteKey;
  readonly attachments = this.configured && attachments;
  readonly draft = signal('');
  readonly copied = signal(false);
  readonly pending = signal(false);
  readonly success = signal(false);
  readonly error = signal('');
  private readonly widget = viewChild<ElementRef<HTMLElement>>('widget');
  private readonly destroy = inject(DestroyRef);
  private readonly api = inject(QuoteApi);
  private id?: string;
  constructor() {
    afterNextRender(() => {
      if (!siteKey) {
        return;
      }
      const script = document.createElement('script');
      script.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';
      const unavailable = () =>
        this.error.set('The spam check could not load. Reload this page or contact us directly.');
      script.onerror = unavailable;
      script.onload = () => {
        const element = this.widget()?.nativeElement;
        if (element && window.turnstile) {
          this.id = window.turnstile.render(element, {
            sitekey: siteKey,
            action: 'inquiry',
            size: 'flexible',
            'error-callback': unavailable,
          });
        }
      };
      document.head.append(script);
      this.destroy.onDestroy(() => {
        if (this.id) {
          window.turnstile?.remove(this.id);
        }
        script.remove();
      });
    });
  }
  clearDraft() {
    this.draft.set('');
    this.copied.set(false);
    this.error.set('');
  }
  async copyMessage(message: HTMLTextAreaElement) {
    try {
      await navigator.clipboard.writeText(message.value);
      this.copied.set(true);
      this.error.set('');
    } catch {
      message.focus();
      message.select();
      this.error.set('Use Copy on the selected text, then paste it into your email.');
    }
  }
  submit(event: SubmitEvent, form: HTMLFormElement) {
    event.preventDefault();
    if (this.pending()) {
      return;
    }
    const data = new FormData(form);
    data.set('kind', this.worker() ? 'worker' : 'quote');
    const file = data.get('attachment');
    if (!data.has('services')) {
      this.error.set('Select at least one service or trade.');
      return;
    }
    if (file instanceof File && file.name && !validFile(file)) {
      this.error.set('Choose a JPEG, PNG, WebP or PDF up to 20 MB.');
      return;
    }
    if (!this.configured) {
      this.error.set('');
      this.draft.set(inquiryText(data, this.worker()));
      return;
    }
    if (!data.get('cf-turnstile-response')) {
      this.error.set('Please complete the spam check before sending.');
      return;
    }
    this.error.set('');
    this.pending.set(true);
    this.api
      .send(data)
      .pipe(
        takeUntilDestroyed(this.destroy),
        finalize(() => this.pending.set(false)),
      )
      .subscribe({
        next: () => {
          form.reset();
          this.success.set(true);
        },
        error: (e: HttpErrorResponse) => {
          if (this.id) {
            window.turnstile?.reset(this.id);
          }
          const message: Record<number, string> = {
            400: 'Check all fields and the attachment type.',
            403: 'The spam check expired. Please complete it again.',
            413: 'Your attachment must be 20 MB or smaller.',
            429: 'Please wait a moment before trying again.',
          };
          this.error.set(
            message[e.status] ?? 'We couldn’t confirm delivery. Please call or email us directly.',
          );
        },
      });
  }
}
