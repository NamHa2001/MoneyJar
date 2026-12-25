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
      fill="outline"
      labelPlacement="stacked"
      inputmode="numeric"
      [label]="label()"
      [value]="display()"
      (ionInput)="onInput($event)"
    ></ion-input>
  `,
})
export class MoneyInput {
  readonly label = input.required<string>();
  readonly value = model<number | null>(null);
  readonly display = computed(() => format(this.value()));

  onInput(event: Event): void {
    const field = event.target as unknown as { value: string };
    const digits = field.value.replace(/\D/g, '').slice(0, String(MAX_AMOUNT).length);
    const amount = digits ? Number(digits) : null;
    this.value.set(amount);
    field.value = format(amount);
  }
}
