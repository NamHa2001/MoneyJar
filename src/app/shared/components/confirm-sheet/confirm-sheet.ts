import { Component, input, output } from '@angular/core';
import { IonButton, IonModal } from '@ionic/angular';

@Component({
  selector: 'app-confirm-sheet',
  imports: [IonButton, IonModal],
  template: `
    <ion-modal [isOpen]="isOpen()" (didDismiss)="onDismiss($event)">
      <ng-template>
        <div class="sheet ion-padding">
          <h2>{{ heading() }}</h2>
          <p>{{ message() }}</p>
          <ion-button expand="block" [color]="confirmColor()" (click)="confirmed.emit()">
            {{ confirmText() }}
          </ion-button>
          <ion-button expand="block" color="light" (click)="cancelled.emit()">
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
  readonly isOpen = input(false);
  readonly heading = input.required<string>();
  readonly message = input('');
  readonly confirmText = input.required<string>();
  readonly cancelText = input.required<string>();
  readonly confirmColor = input('primary');
  readonly confirmed = output<void>();
  readonly cancelled = output<void>();

  // Bấm ra ngoài hoặc nhấn Esc cũng tính là hủy
  onDismiss(event: CustomEvent<{ role?: string }>): void {
    if (event.detail.role === 'backdrop') {
      this.cancelled.emit();
    }
  }
}
