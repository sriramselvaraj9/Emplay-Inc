import { Component } from '@angular/core';
import { FormBuilder, Validators } from '@angular/forms';
import { Router } from '@angular/router';

import { PromptService } from '../../services/prompt.service';

@Component({
  selector: 'app-add-prompt',
  templateUrl: './add-prompt.component.html',
  styleUrls: ['./add-prompt.component.css']
})
export class AddPromptComponent {
  serverError = '';

  promptForm = this.fb.group({
    title: ['', [Validators.required, Validators.minLength(3)]],
    content: ['', [Validators.required, Validators.minLength(20)]],
    complexity: [1, [Validators.required, Validators.min(1), Validators.max(10)]]
  });

  constructor(
    private readonly fb: FormBuilder,
    private readonly promptService: PromptService,
    private readonly router: Router
  ) {}

  get title() {
    return this.promptForm.get('title');
  }

  get content() {
    return this.promptForm.get('content');
  }

  get complexity() {
    return this.promptForm.get('complexity');
  }

  submit(): void {
    this.serverError = '';

    if (this.promptForm.invalid) {
      this.promptForm.markAllAsTouched();
      return;
    }

    const payload = {
      title: this.title?.value || '',
      content: this.content?.value || '',
      complexity: Number(this.complexity?.value || 1)
    };

    this.promptService.createPrompt(payload).subscribe({
      next: () => {
        this.router.navigate(['/prompts']);
      },
      error: (error) => {
        this.serverError =
          error?.error?.errors?.title ||
          error?.error?.errors?.content ||
          error?.error?.errors?.complexity ||
          'Unable to create prompt. Please try again.';
      }
    });
  }
}
