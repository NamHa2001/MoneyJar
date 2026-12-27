import { Component, input } from '@angular/core';

@Component({
  selector: 'app-notice-box',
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
      margin-bottom: 16px;
      padding: 12px 16px;
      border: 1px solid #f5e3b3;
      border-radius: var(--mj-r-card);
      background: #fff7e0;
      color: #6b4e00;
      font-size: 15px;
    }
  `,
})
export class NoticeBox {
  readonly heading = input.required<string>();
  readonly detail = input('');
}
