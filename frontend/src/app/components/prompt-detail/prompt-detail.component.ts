import { Component, OnDestroy, OnInit } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { Subject, switchMap, takeUntil } from 'rxjs';

import { Prompt } from '../../prompt.model';
import { PromptService } from '../../services/prompt.service';

@Component({
  selector: 'app-prompt-detail',
  templateUrl: './prompt-detail.component.html',
  styleUrls: ['./prompt-detail.component.css']
})
export class PromptDetailComponent implements OnInit, OnDestroy {
  prompt?: Prompt;
  loading = true;
  errorMessage = '';
  private readonly destroy$ = new Subject<void>();

  constructor(
    private readonly route: ActivatedRoute,
    private readonly promptService: PromptService
  ) {}

  ngOnInit(): void {
    this.route.paramMap
      .pipe(
        switchMap((params) => this.promptService.getPrompt(params.get('id') || '')),
        takeUntil(this.destroy$)
      )
      .subscribe({
        next: (prompt) => {
          this.prompt = prompt;
          this.loading = false;
        },
        error: () => {
          this.errorMessage = 'Prompt not found or unavailable.';
          this.loading = false;
        }
      });
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }
}
