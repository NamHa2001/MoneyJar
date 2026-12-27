import { Component, input, model, output } from '@angular/core';
import { IonButton, IonIcon, IonModal } from '@ionic/angular';
import { addIcons } from 'ionicons';
import { helpCircleOutline, trashOutline } from 'ionicons/icons';

@Component({
  selector: 'app-confirm-sheet',
  imports: [IonButton, IonIcon, IonModal],
  template: `
    <ion-modal
      class="confirm-dialog"
      [isOpen]="isOpen()"
      (willPresent)="onPresent()"
      (didDismiss)="onDismiss($event)"
    >
      <ng-template>
        <div class="sheet" [class.danger]="confirmColor() === 'danger'">
          <span class="mark">
            <ion-icon
              [name]="confirmColor() === 'danger' ? 'trash-outline' : 'help-circle-outline'"
              aria-hidden="true"
            ></ion-icon>
          </span>
          <h2>{{ heading() }}</h2>
          <p>{{ message() }}</p>
          <div class="buttons">
            <ion-button
              fill="outline"
              class="cancel"
              data-testid="confirm-cancel"
              (click)="cancel()"
            >
              {{ cancelText() }}
            </ion-button>
            <ion-button
              class="ok"
              [color]="confirmColor()"
              [attr.data-testid]="confirmTestId()"
              (click)="confirm()"
            >
              {{ confirmText() }}
            </ion-button>
          </div>
        </div>
      </ng-template>
    </ion-modal>
  `,
  styles: `
    // Điện thoại: trượt từ dưới lên; máy tính: hộp giữa màn hình
    ion-modal {
      --height: auto;
      --border-radius: 24px 24px 0 0;
      // Ionic tắt nền mờ khi cửa sổ mở chồng lên cửa sổ khác nên phải ép lại
      --backdrop-opacity: 0.45 !important;
      --box-shadow: 0 16px 48px rgba(30, 20, 70, 0.25) !important;
      align-items: flex-end;
    }

    .sheet {
      display: flex;
      flex-direction: column;
      align-items: center;
      padding: 28px 24px 24px;
      color: var(--mj-text);
      text-align: center;
    }

    .mark {
      display: grid;
      place-items: center;
      width: 80px;
      height: 80px;
      margin-bottom: 16px;
      border-radius: 50%;
      background: var(--mj-accent-soft);
      box-shadow: 0 0 0 8px #faf8ff;
      color: var(--mj-accent);
      font-size: 32px;
    }

    .danger .mark {
      background: #fdecef;
      box-shadow: 0 0 0 8px #fff6f8;
      color: var(--mj-negative);
    }

    h2 {
      margin: 0 0 8px;
      font-size: 22px;
      font-weight: 700;
    }

    p {
      margin: 0 0 24px;
      color: var(--mj-text-2);
      font-size: 15px;
      line-height: 1.5;
    }

    .buttons {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 12px;
      width: 100%;
    }

    ion-button {
      --border-radius: 12px;
      --box-shadow: none;
      height: 48px;
      margin: 0;
      font-size: 16px;
      font-weight: 700;
      letter-spacing: 0;
      text-transform: none;
    }

    .cancel {
      --background: #fff;
      --border-color: var(--mj-line);
      --border-width: 1px;
      --color: var(--mj-text);
    }

    .ok:not([color='danger']) {
      --background: var(--mj-grad);
    }

    @media (min-width: 768px) {
      ion-modal {
        --width: 424px;
        --border-radius: 24px;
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

  constructor() {
    addIcons({ helpCircleOutline, trashOutline });
  }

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
