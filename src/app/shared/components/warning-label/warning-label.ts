import { Component, computed, input } from '@angular/core';
import { MESSAGES } from '../../../core/messages';

export type WarningStatus = keyof typeof MESSAGES.warningLabels;

@Component({
  selector: 'app-warning-label',
  template: `{{ text() }}`,
  host: { '[class]': 'status()' },
  styles: `
    :host {
      display: inline-block;
      padding: 2px 8px;
      border-radius: 999px;
      font-size: 12px;
      font-weight: 600;
    }

    :host(.empty) {
      background: #fde2e2;
      color: #9b1c1c;
    }

    :host(.critical) {
      background: #ffe8d5;
      color: #9a3412;
    }

    :host(.low) {
      background: #fff3c4;
      color: #6b4e00;
    }

    :host(.ok) {
      background: #dcfce7;
      color: #166534;
    }
  `,
})
export class WarningLabel {
  readonly status = input.required<WarningStatus>();
  readonly text = computed(() => MESSAGES.warningLabels[this.status()]);
}
