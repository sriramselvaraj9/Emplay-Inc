import { Component, OnInit } from '@angular/core';

import { Prompt } from '../../prompt.model';
import { PromptService } from '../../services/prompt.service';

@Component({
  selector: 'app-prompt-list',
  templateUrl: './prompt-list.component.html',
  styleUrls: ['./prompt-list.component.css']
})
export class PromptListComponent implements OnInit {
  prompts: Prompt[] = [];
  loading = true;
  errorMessage = '';

  constructor(private readonly promptService: PromptService) {}

  ngOnInit(): void {
    this.promptService.getPrompts().subscribe({
      next: (prompts) => {
        this.prompts = prompts;
        this.loading = false;
      },
      error: () => {
        this.errorMessage = 'Could not load prompts right now.';
        this.loading = false;
      }
    });
  }

  complexityClass(level: number): string {
    if (level <= 3) {
      return 'low';
    }

    if (level <= 7) {
      return 'medium';
    }

    return 'high';
  }
}
