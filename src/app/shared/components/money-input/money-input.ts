import { Component, computed, input, model } from '@angular/core';
import { IonInput } from '@ionic/angular';
import { MAX_AMOUNT } from '../../../core/models/limits';

const formatter = new Intl.NumberFormat('vi-VN');
const format = (value: number | null) => (value === null ? '' : formatter.format(value));

@Component({
  selector: 'app-money-input',
  imports: [IonInput],
  template: `
    <ion-input
      #field
      fill="outline"
      labelPlacement="stacked"
      inputmode="numeric"
      [label]="label()"
      [value]="display()"
      (ionInput)="field.value = onInput($event.detail.value)"
    ></ion-input>
  `,
})
export class MoneyInput {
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
