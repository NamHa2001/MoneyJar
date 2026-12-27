import { Component, computed, input, model } from '@angular/core';
import { IonIcon, IonInput } from '@ionic/angular';
import { addIcons } from 'ionicons';
import { cashOutline } from 'ionicons/icons';
import { MAX_AMOUNT } from '../../../core/models/limits';

const formatter = new Intl.NumberFormat('vi-VN');
const format = (value: number | null) => (value === null ? '' : formatter.format(value));

@Component({
  selector: 'app-money-input',
  imports: [IonIcon, IonInput],
  template: `
    <div class="mj-field">
      <span class="mj-label">{{ label() }}</span>
      <ion-input
        #field
        fill="outline"
        inputmode="numeric"
        [attr.aria-label]="label()"
        [value]="display()"
        (ionInput)="field.value = onInput($event.detail.value)"
      >
        <ion-icon slot="start" name="cash-outline" aria-hidden="true"></ion-icon>
        <span slot="end" class="unit">₫</span>
      </ion-input>
    </div>
  `,
  styles: `
    .unit {
      color: var(--mj-accent);
      font-weight: 600;
    }
  `,
})
export class MoneyInput {
  constructor() {
    addIcons({ cashOutline });
  }

  readonly label = input.required<string>();
  readonly value = model<number | null>(null);
  readonly display = computed(() => format(this.value()));

  // Trả về chuỗi đã định dạng để ghi lại vào ô nhập
  onInput(raw: string | null | undefined): string {
    const digits = (raw ?? '').replace(/\D/g, '').slice(0, String(MAX_AMOUNT).length);
    const amount = digits ? Number(digits) : null;
    this.value.set(amount);
    return format(amount);
  }
}
