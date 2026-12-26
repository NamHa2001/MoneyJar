import { Component, input, model, output } from '@angular/core';
import { IonButton, IonModal } from '@ionic/angular';

@Component({
  selector: 'app-confirm-sheet',
  imports: [IonButton, IonModal],
  template: `
    <ion-modal [isOpen]="isOpen()" (willPresent)="onPresent()" (didDismiss)="onDismiss($event)">
      <ng-template>
        <div class="sheet ion-padding">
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
    ion-modal {
      --height: auto;
      --border-radius: 20px 20px 0 0;
      align-items: flex-end;
    }

    .sheet {
      text-align: center;
    }

    ion-button {
      text-transform: none;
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
