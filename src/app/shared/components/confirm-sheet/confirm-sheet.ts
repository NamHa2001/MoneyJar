import { Component, input, model, output } from '@angular/core';
import { IonButton, IonModal } from '@ionic/angular';

@Component({
  selector: 'app-confirm-sheet',
  imports: [IonButton, IonModal],
  template: `
    <ion-modal [isOpen]="isOpen()" (willPresent)="onPresent()" (didDismiss)="onDismiss($event)">
      <ng-template>
        <div class="sheet">
          <h2>{{ heading() }}</h2>
          <p>{{ message() }}</p>
          <ion-button
            expand="block"
            [color]="confirmColor()"
            [attr.data-testid]="confirmTestId()"
            (click)="confirm()"
          >
            {{ confirmText() }}
          </ion-button>
          <ion-button expand="block" color="light" data-testid="confirm-cancel" (click)="cancel()">
            {{ cancelText() }}
          </ion-button>
        </div>
      </ng-template>
    </ion-modal>
  `,
  styles: `
    // Mở chồng lên cửa sổ khác vẫn có nền mờ và bóng để tách lớp
    ion-modal {
      --height: auto;
      --border-radius: var(--mj-r-panel) var(--mj-r-panel) 0 0;
      --backdrop-opacity: 0.4;
      --box-shadow: 0 16px 48px rgba(0, 0, 0, 0.12);
      align-items: flex-end;
    }

    .sheet {
      padding: 24px 20px 20px;
      color: var(--mj-text);
      text-align: center;
    }

    h2 {
      margin: 0 0 8px;
      font-size: 20px;
      font-weight: 500;
    }

    p {
      margin: 0 0 20px;
      color: var(--mj-text-2);
      font-size: 15px;
      line-height: 1.5;
    }

    ion-button {
      --border-radius: var(--mj-r-control);
      --box-shadow: none;
      height: 44px;
      margin: 0 0 8px;
      font-size: 16px;
      font-weight: 500;
      letter-spacing: 0;
      text-transform: none;
    }

    // Máy tính: hiện giữa màn hình thay vì trượt từ dưới lên
    @media (min-width: 768px) {
      ion-modal {
        --width: 420px;
        --border-radius: var(--mj-r-panel);
        align-items: center;
      }
    }
  `,
})
export class ConfirmSheet {
  readonly isOpen = model(false);
  readonly heading = input.required<string>();
  readonly message = input('');
  readonly confirmText = input.required<string>();
  readonly cancelText = input.required<string>();
  readonly confirmColor = input('primary');
  readonly confirmTestId = input('confirm-ok');
  readonly confirmed = output<void>();
  readonly cancelled = output<void>();

  // Chặn bấm đúp: mỗi lần mở chỉ xác nhận được một lần
  private hasConfirmed = false;

  onPresent(): void {
    this.hasConfirmed = false;
  }

  confirm(): void {
    if (this.hasConfirmed) {
      return;
    }
    this.hasConfirmed = true;
    this.confirmed.emit();
  }

  cancel(): void {
    this.isOpen.set(false);
    this.cancelled.emit();
  }

  // Bấm ra ngoài hoặc nhấn Esc cũng tính là hủy
  onDismiss(event: CustomEvent<{ role?: string }>): void {
    this.isOpen.set(false);
    if (event.detail.role === 'backdrop') {
      this.cancelled.emit();
    }
  }
}
