import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';

import { Prompt } from '../prompt.model';

@Injectable({ providedIn: 'root' })
export class PromptService {
  private readonly baseUrl = '/prompts/';

  constructor(private readonly http: HttpClient) {}

  getPrompts(): Observable<Prompt[]> {
    return this.http.get<Prompt[]>(this.baseUrl);
  }

  getPrompt(id: string): Observable<Prompt> {
    return this.http.get<Prompt>(`${this.baseUrl}${id}/`);
  }

  createPrompt(payload: { title: string; content: string; complexity: number }): Observable<Prompt> {
    return this.http.post<Prompt>(this.baseUrl, payload);
  }
}
