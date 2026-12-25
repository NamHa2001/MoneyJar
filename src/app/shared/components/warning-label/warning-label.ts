import { Component, input } from '@angular/core';

@Component({
  selector: 'app-warning-label',
  template: `
    <strong>{{ heading() }}</strong>
    @if (detail()) {
      <span>{{ detail() }}</span>
    }
  `,
  host: { role: 'status' },
  styles: `
    :host {
      display: flex;
      flex-direction: column;
      gap: 4px;
      padding: 12px;
      border: 1px solid #f5d565;
      border-radius: 8px;
      background: #fff3c4;
      color: #6b4e00;
    }
  `,
})
export class WarningLabel {
  readonly heading = input.required<string>();
  readonly detail = input('');
}
