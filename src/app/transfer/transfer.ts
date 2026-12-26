import { Component, computed, inject, signal } from '@angular/core';
import {
  IonButton,
  IonContent,
  IonHeader,
  IonInput,
  IonItem,
  IonLabel,
  IonList,
  IonSelect,
  IonSelectOption,
  IonTitle,
  IonToolbar,
} from '@ionic/angular';
import { QueryDocumentSnapshot } from 'firebase/firestore';
import { AuthService } from '../core/auth/auth-service';
import { MESSAGES } from '../core/messages';
import { Jar, Transfer } from '../core/models';
import { NOTE_MAX_LENGTH } from '../core/models/limits';
import { vietnamDate } from '../income/income-draft';
import { MoneyInput } from '../shared/components/money-input/money-input';
import { DayMonthPipe } from '../shared/pipes/day-month.pipe';
import { VndPipe } from '../shared/pipes/vnd.pipe';
import { TransferDraft, isValidTransfer } from './transfer-draft';
import { TransferService } from './transfer.service';

@Component({
  selector: 'app-transfer',
  imports: [
    IonButton,
    IonContent,
    IonHeader,
    IonInput,
    IonItem,
    IonLabel,
    IonList,
    IonSelect,
    IonSelectOption,
    IonTitle,
    IonToolbar,
    MoneyInput,
    DayMonthPipe,
    VndPipe,
  ],
  templateUrl: './transfer.html',
})
export class TransferPage {
  private readonly authService = inject(AuthService);
  private readonly service = inject(TransferService);

  readonly noteMax = NOTE_MAX_LENGTH;
  readonly today = vietnamDate(new Date());
  readonly monthStart = `${this.today.slice(0, 7)}-01`;

  readonly fromJarId = signal('');
  readonly toJarId = signal('');
  readonly amount = signal<number | null>(null);
  readonly date = signal(this.today);
  readonly note = signal('');
  readonly busy = signal(false);
  readonly error = signal('');

  readonly jars = signal<(Jar & { id: string })[]>([]);
  readonly activeJars = computed(() => this.jars().filter((jar) => jar.isActive));
  readonly items = signal<(Transfer & { id: string })[]>([]);
  readonly cursor = signal<QueryDocumentSnapshot<Transfer> | null>(null);
  readonly loadError = signal('');

  // Cùng nội dung thì gửi lại cùng ID, tránh ghi trùng
  private pending: { key: string; id: string } | null = null;

  text(event: { detail: { value?: string | number | null } }): string {
    return String(event.detail.value ?? '');
  }

  jarName(id: string): string {
    return this.jars().find((jar) => jar.id === id)?.name ?? '';
  }

  ionViewWillEnter(): void {
    void this.load();
  }

  async load(more = false): Promise<void> {
    const uid = this.authService.currentUser?.uid;
    if (!uid) return;

    this.loadError.set('');
    try {
      const after = more ? this.cursor() : null;
      const [jars, page] = await Promise.all([
        this.service.jars(uid),
        this.service.history(uid, after),
      ]);
      this.jars.set(jars);
      this.items.update((items) => (more ? [...items, ...page.items] : page.items));
      this.cursor.set(page.cursor);
    } catch {
      this.loadError.set(MESSAGES.loadFailed);
    }
  }

  async save(): Promise<void> {
    const uid = this.authService.currentUser?.uid;
    if (!uid || this.busy()) return;

    const draft: TransferDraft = {
      fromJarId: this.fromJarId(),
      toJarId: this.toJarId(),
      amount: this.amount(),
      date: this.date(),
      note: this.note(),
    };
    if (!isValidTransfer(draft, new Date())) {
      this.error.set(MESSAGES.saveFailed);
      return;
    }

    this.error.set('');
    this.busy.set(true);
    try {
      const key = JSON.stringify(draft);
      if (this.pending?.key !== key) {
        this.pending = { key, id: this.service.newTransferId(uid) };
      }
      const result = await this.service.save(uid, this.pending.id, draft);

      if (result.status === 'success') {
        this.pending = null;
        this.amount.set(null);
        this.note.set('');
        await this.load();
      } else {
        const messages = {
          offline: MESSAGES.networkRequired,
          unknown: MESSAGES.unknownResult,
          failed: MESSAGES.saveFailed,
        };
        this.error.set(messages[result.status]);
      }
    } catch {
      this.error.set(MESSAGES.saveFailed);
    } finally {
      this.busy.set(false);
    }
  }
}