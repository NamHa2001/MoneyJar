import { Component, computed, input, model, signal } from '@angular/core';
import { IonIcon, IonInput } from '@ionic/angular';
import { addIcons } from 'ionicons';
import { cashOutline } from 'ionicons/icons';

// Dài hơn giới hạn để số quá lớn vẫn bị form từ chối, không bị cắt
const MAX_DIGITS = 15;
// Dấu chấm hàng nghìn đúng chỗ, ví dụ 1.000.000
const GROUPED = /^\d{1,3}(\.\d{3})+$/;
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
  // Chữ đang gõ khi không phải số nguyên dương, giữ nguyên để người dùng thấy
  private readonly rejected = signal<string | null>(null);
  readonly display = computed(() =>
    this.value() === null && this.rejected() !== null ? this.rejected()! : format(this.value()),
  );

  // Trả về chuỗi để ghi lại vào ô nhập
  onInput(raw: string | null | undefined): string {
    const text = (raw ?? '').trim();
    if (this.isNotWholeNumber(text)) {
      this.rejected.set(text);
      this.value.set(null);
      return text;
    }
    this.rejected.set(null);
    const digits = text.replace(/\D/g, '').slice(0, MAX_DIGITS);
    const amount = digits ? Number(digits) : null;
    this.value.set(amount);
    return format(amount);
  }

  // Số âm, hoặc dấu chấm, phẩy người dùng tự gõ làm phần thập phân
  private isNotWholeNumber(text: string): boolean {
    if (text.includes('-') || text.includes(',')) return true;
    if (!text.includes('.') || GROUPED.test(text)) return false;
    const dots = (value: string) => value.split('.').length;
    return this.rejected() !== null || dots(text) > dots(this.display());
  }
}
