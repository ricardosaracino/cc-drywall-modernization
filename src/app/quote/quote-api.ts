import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';

@Injectable({ providedIn: 'root' })
export class QuoteApi {
  private readonly http = inject(HttpClient);
  send(body: FormData) {
    return this.http.post<{ accepted: boolean }>('/api/inquiry', body);
  }
}
