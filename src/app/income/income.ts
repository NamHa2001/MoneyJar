import { Component, inject, signal } from '@angular/core';
import { IonButton, IonContent, IonHeader, IonInput, IonTitle, IonToolbar } from '@ionic/angular';
import { AuthService } from '../core/auth/auth-service';
import { MESSAGES } from '../core/messages';
import { NOTE_MAX_LENGTH, SOURCE_MAX_LENGTH } from '../core/models/limits';
import { MoneyInput } from '../shared/components/money-input/money-input';
import { IncomeDraft, invalidField, vietnamDate } from './income-draft';
import { IncomeService } from './income.service';

@Component({
  selector: 'app-income',
  imports: [IonButton, IonContent, IonHeader, IonInput, IonTitle, IonToolbar, MoneyInput],
  templateUrl: './income.html',
})
export class IncomePage {
  private readonly authService = inject(AuthService);
  private readonly incomeService = inject(IncomeService);

  readonly sourceMax = SOURCE_MAX_LENGTH;
  readonly noteMax = NOTE_MAX_LENGTH;
  readonly today = vietnamDate(new Date());
  readonly monthStart = `${this.today.slice(0, 7)}-01`;

  readonly source = signal('');
  readonly amount = signal<number | null>(null);
  readonly date = signal(this.today);
  readonly note = signal('');
  readonly busy = signal(false);
  readonly error = signal('');

  // Cùng nội dung thì gửi lại cùng ID, tránh ghi trùng
  private pending: { key: string; id: string } | null = null;

  text(event: { detail: { value?: string | number | null } }): string {
    return String(event.detail.value ?? '');
  }

  async save(): Promise<void> {
    const uid = this.authService.currentUser?.uid;
    if (!uid || this.busy()) return;

    const draft: IncomeDraft = {
      source: this.source(),
      amount: this.amount(),
      date: this.date(),
      note: this.note(),
    };
    const invalid = invalidField(draft, new Date());
    if (invalid) {
      const messages = {
        source: MESSAGES.incomeSourceRequired,
        amount: MESSAGES.invalidAmount,
        date: MESSAGES.saveFailed,
      };
      this.error.set(messages[invalid]);
      return;
    }

    this.error.set('');
    this.busy.set(true);
    try {
      const key = JSON.stringify(draft);
      if (this.pending?.key !== key) {
        this.pending = { key, id: this.incomeService.newIncomeId(uid) };
      }
      const result = await this.incomeService.save(uid, this.pending.id, draft);

      if (result.status === 'success') {
        this.pending = null;
        this.source.set('');
        this.amount.set(null);
        this.note.set('');
      } else {
        this.error.set(
          result.status === 'offline' ? MESSAGES.networkRequired : MESSAGES.saveFailed,
        );
      }
    } catch {
      this.error.set(MESSAGES.saveFailed);
    } finally {
      this.busy.set(false);
    }
  }
}
