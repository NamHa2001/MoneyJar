import { addIcons } from 'ionicons';
import { arrowForward, createOutline, swapHorizontal, timeOutline } from 'ionicons/icons';
import { Component, computed, inject, signal } from '@angular/core';
import {
  IonButton,
  IonContent,
  IonIcon,
  IonImg,
  IonInput,
  IonItem,
  IonLabel,
  IonList,
  IonSelect,
  IonSelectOption,
} from '@ionic/angular';
import { QueryDocumentSnapshot } from 'firebase/firestore';
import { AuthService } from '../core/auth/auth-service';
import { DeleteService, Shortfall } from '../core/delete/delete.service';
import { runDelete } from '../core/delete/run-delete';
import { MESSAGES } from '../core/messages';
import { Jar, Transfer } from '../core/models';
import { MAX_AMOUNT, MIN_AMOUNT, NOTE_MAX_LENGTH } from '../core/models/limits';
import { vietnamDayKey } from '../core/time/date';
import { ConfirmSheet } from '../shared/components/confirm-sheet/confirm-sheet';
import { MoneyInput } from '../shared/components/money-input/money-input';
import { DayMonthPipe } from '../shared/pipes/day-month.pipe';
import { VndPipe } from '../shared/pipes/vnd.pipe';
import { TransferDraft, isValidTransfer } from './transfer-draft';
import { TransferService } from './transfer.service';

@Component({
  selector: 'app-transfer',
  imports: [
    ConfirmSheet,
    IonButton,
    IonContent,
    IonIcon,
    IonImg,
    IonInput,
    IonItem,
    IonLabel,
    IonList,
    IonSelect,
    IonSelectOption,
    MoneyInput,
    DayMonthPipe,
    VndPipe,
  ],
  templateUrl: './transfer.html',
  styleUrl: './transfer.scss',
})
export class TransferPage {
  constructor() {
    addIcons({ arrowForward, createOutline, swapHorizontal, timeOutline });
  }

  private readonly authService = inject(AuthService);
  private readonly deleteService = inject(DeleteService);
  readonly removing = signal<(Transfer & { id: string }) | null>(null);
  readonly deleteError = signal('');
  readonly shortfalls = signal<Shortfall[]>([]);
  readonly messages = MESSAGES;
  private readonly service = inject(TransferService);

  readonly noteMax = NOTE_MAX_LENGTH;
  readonly today = vietnamDayKey(new Date());
  readonly currentMonth = this.today.slice(0, 7);
  readonly monthStart = `${this.currentMonth}-01`;

  readonly fromJarId = signal('');
  readonly toJarId = signal('');
  readonly amount = signal<number | null>(null);
  readonly date = signal(this.today);
  readonly note = signal('');
  readonly busy = signal(false);
  readonly error = signal('');
  readonly success = signal('');
  readonly newDate = signal('');

  readonly month = signal(this.currentMonth);
  readonly jars = signal<(Jar & { id: string })[]>([]);
  readonly activeJars = computed(() => this.jars().filter((jar) => jar.isActive));
  readonly items = signal<(Transfer & { id: string })[]>([]);
  readonly cursor = signal<QueryDocumentSnapshot<Transfer> | null>(null);
  readonly loadError = signal('');

  // Bỏ kết quả của lần tải cũ khi đã đổi tháng
  private request = 0;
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

  selectMonth(month: string): void {
    this.month.set(month || this.currentMonth);
    void this.load();
  }

  async load(more = false): Promise<void> {
    const uid = this.authService.currentUser?.uid;
    if (!uid) return;

    const request = ++this.request;
    const after = more ? this.cursor() : null;
    if (!more) {
      this.items.set([]);
      this.cursor.set(null);
    }
    this.loadError.set('');
    try {
      const [jars, page] = await Promise.all([
        this.service.jars(uid),
        this.service.history(uid, this.month(), after),
      ]);
      if (request !== this.request) return;
      this.jars.set(jars);
      this.items.update((items) => [...items, ...page.items]);
      this.cursor.set(page.cursor);
    } catch {
      if (request === this.request) this.loadError.set(MESSAGES.loadFailed);
    }
  }

  // Ngày thuộc tháng cũ thì chưa ghi, hỏi lại với ngày hôm nay (SRS 7.4.4)
  private askNewDate(): boolean {
    const today = vietnamDayKey(new Date());
    if (!this.date() || this.date().slice(0, 7) >= today.slice(0, 7)) return false;
    this.newDate.set(today);
    return true;
  }

  confirmNewDate(): void {
    this.date.set(this.newDate());
    void this.save();
  }

  async save(): Promise<void> {
    this.success.set('');
    this.newDate.set('');
    if (!this.busy() && this.askNewDate()) return;
    const uid = this.authService.currentUser?.uid;
    if (!uid || this.busy()) return;

    const draft: TransferDraft = {
      fromJarId: this.fromJarId(),
      toJarId: this.toJarId(),
      amount: this.amount(),
      date: this.date(),
      note: this.note(),
    };
    const amount = draft.amount;
    if (amount === null || amount < MIN_AMOUNT || amount > MAX_AMOUNT) {
      this.error.set(MESSAGES.invalidAmount);
      return;
    }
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

      if (result.status !== 'success') {
        const messages = {
          offline: MESSAGES.networkRequired,
          unknown: MESSAGES.unknownResult,
          failed: MESSAGES.saveFailed,
        };
        this.error.set(messages[result.status]);
        if (result.status === 'failed' && this.askNewDate()) this.error.set('');
      } else if (result.value > 0) {
        this.error.set(MESSAGES.notEnoughInJar(new VndPipe().transform(result.value)));
        void this.load();
      } else {
        this.pending = null;
        this.success.set(MESSAGES.writeSuccess);
        this.amount.set(null);
        this.note.set('');
        await this.load();
      }
    } catch {
      this.error.set(MESSAGES.saveFailed);
    } finally {
      this.busy.set(false);
    }
  }

  // SRS 7.5: chỉ gọi sau khi người dùng đã xác nhận
  async remove(): Promise<void> {
    const uid = this.authService.currentUser?.uid;
    const item = this.removing();
    this.removing.set(null);
    if (!uid || !item || this.busy()) return;

    this.deleteError.set('');
    this.shortfalls.set([]);
    this.busy.set(true);
    const view = await runDelete(() => this.deleteService.deleteTransfer(uid, item.id));
    this.deleteError.set(view.error);
    this.shortfalls.set(view.shortfalls);
    if (view.reload) await this.load();
    this.busy.set(false);
  }
}
