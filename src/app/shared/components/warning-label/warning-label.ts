import { Component, computed, input } from '@angular/core';
import { MESSAGES } from '../../../core/messages';

export type WarningStatus = keyof typeof MESSAGES.warningLabels;

@Component({
  selector: 'app-warning-label',
  template: `{{ text() }}`,
  host: { '[class]': 'status()' },
  styles: `
    // Nhãn viên thuốc có chấm màu phía trước
    :host::before {
      display: inline-block;
      width: 6px;
      height: 6px;
      margin-right: 6px;
      border-radius: 50%;
      background: currentColor;
      vertical-align: middle;
      content: '';
    }

    :host {
      display: inline-block;
      padding: 3px 8px;
      border-radius: 999px;
      font-size: 12px;
      white-space: nowrap;
      font-weight: 500;
    }

    :host(.empty) {
      background: #fce3ea;
      color: #d02a50;
    }

    :host(.critical) {
      background: #fde7e1;
      color: #d9481e;
    }

    :host(.low) {
      background: #fff3c4;
      color: #6b4e00;
    }

    :host(.ok) {
      background: #e2f4e7;
      color: #1e8a44;
    }
  `,
})
export class WarningLabel {
  readonly status = input.required<WarningStatus>();
  readonly text = computed(() => MESSAGES.warningLabels[this.status()]);
}
