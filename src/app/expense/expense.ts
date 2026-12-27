import { addIcons } from 'ionicons';
import {
  arrowUp,
  calendarOutline,
  checkmark,
  closeOutline,
  createOutline,
  searchOutline,
  timeOutline,
} from 'ionicons/icons';
import { Component, computed, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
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
import { Expense, Jar } from '../core/models';
import { NOTE_MAX_LENGTH } from '../core/models/limits';
import { vietnamDayKey } from '../core/time/date';
import { ConfirmSheet } from '../shared/components/confirm-sheet/confirm-sheet';
import { MoneyInput } from '../shared/components/money-input/money-input';
import { DayMonthPipe } from '../shared/pipes/day-month.pipe';
import { VndPipe } from '../shared/pipes/vnd.pipe';
import { ExpenseDraft, invalidField } from './expense-draft';
import { ExpenseService, SaveOutcome } from './expense.service';

type Short = Extract<SaveOutcome, { kind: 'short' }>;

@Component({
  selector: 'app-expense',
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
  templateUrl: './expense.html',
})
export class ExpensePage {
  constructor() {
    addIcons({
      arrowUp,
      calendarOutline,
      checkmark,
      closeOutline,
      createOutline,
      searchOutline,
      timeOutline,
    });
  }

  private readonly authService = inject(AuthService);
  private readonly deleteService = inject(DeleteService);
  readonly removing = signal<(Expense & { id: string }) | null>(null);
  readonly deleteError = signal('');
  readonly shortfalls = signal<Shortfall[]>([]);
  private readonly service = inject(ExpenseService);
  private readonly router = inject(Router);

  readonly messages = MESSAGES;
  readonly noteMax = NOTE_MAX_LENGTH;
  readonly today = vietnamDayKey(new Date());
  readonly currentMonth = this.today.slice(0, 7);
  readonly monthStart = `${this.currentMonth}-01`;

  readonly jarId = signal('');
  readonly amount = signal<number | null>(null);
  readonly date = signal(this.today);
  readonly note = signal('');
  readonly busy = signal(false);
  readonly error = signal('');
  readonly success = signal('');
  readonly newDate = signal('');
  readonly short = signal<Short | null>(null);
  readonly sourceId = signal('');

  readonly month = signal(this.currentMonth);
  readonly from = signal('');
  readonly to = signal('');
  readonly jarFilter = signal('');
  // Mở ô Từ ngày, Đến ngày
  readonly showDates = signal(false);
  readonly keyword = signal('');

  readonly jars = signal<(Jar & { id: string })[]>([]);
  readonly activeJars = computed(() => this.jars().filter((jar) => jar.isActive));
  readonly items = signal<(Expense & { id: string })[]>([]);
  readonly visible = computed(() => {
    const key = this.keyword().trim().toLocaleLowerCase('vi');
    return this.items().filter((item) => (item.note ?? '').toLocaleLowerCase('vi').includes(key));
  });
  readonly cursor = signal<QueryDocumentSnapshot<Expense> | null>(null);
  readonly loading = signal(false);
  readonly loadError = signal('');

  private request = 0;
  // Cùng nội dung thì gửi lại cùng ID, tránh ghi trùng
  private pending: { key: string; id: string; transferId: string } | null = null;

  text(event: { detail: { value?: string | number | null } }): string {
    return String(event.detail.value ?? '');
  }

  jarName(id: string): string {
    return this.jars().find((jar) => jar.id === id)?.name ?? '';
  }

  ionViewWillEnter(): void {
    this.cancelBorrow();
    void this.load();
  }

  selectMonth(month: string): void {
    this.month.set(month || this.currentMonth);
    this.from.set('');
    this.to.set('');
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
    this.loading.set(true);
    try {
      const filter = {
        month: this.month(),
        from: this.from(),
        to: this.to(),
        jarId: this.jarFilter(),
      };
      const [jars, page] = await Promise.all([
        this.service.jars(uid),
        this.service.history(uid, filter, after),
      ]);
      if (request !== this.request) return;
      this.jars.set(jars);
      this.items.update((items) => [...items, ...page.items]);
      this.cursor.set(page.cursor);
    } catch {
      if (request === this.request) this.loadError.set(MESSAGES.loadFailed);
    } finally {
      if (request === this.request) this.loading.set(false);
    }
  }

  readonly otherTotal = computed(() =>
    this.activeJars()
      .filter((jar) => jar.id !== this.jarId())
      .reduce((sum, jar) => sum + jar.balance, 0),
  );

  cancelBorrow(): void {
    this.short.set(null);
    this.sourceId.set('');
    this.error.set('');
  }

  declineBorrow(): void {
    const missing = new VndPipe().transform(this.short()?.missing);
    this.cancelBorrow();
    this.error.set(MESSAGES.notEnoughInJar(missing));
  }

  goTransfer(): void {
    this.cancelBorrow();
    void this.router.navigateByUrl('/transfer');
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

    const draft: ExpenseDraft = {
      jarId: this.jarId(),
      amount: this.amount(),
      date: this.date(),
      note: this.note(),
    };
    const invalid = invalidField(draft, new Date());
    if (invalid) {
      this.error.set(invalid === 'amount' ? MESSAGES.invalidAmount : MESSAGES.saveFailed);
      return;
    }

    this.error.set('');
    this.busy.set(true);
    try {
      const key = JSON.stringify([draft, this.sourceId()]);
      if (this.pending?.key !== key) {
        this.pending = {
          key,
          id: this.service.newExpenseId(uid),
          transferId: this.service.newTransferId(uid),
        };
      }
      const short = this.short();
      const borrow =
        short && this.sourceId()
          ? {
              fromJarId: this.sourceId(),
              amount: short.missing,
              transferId: this.pending.transferId,
            }
          : null;
      const result = await this.service.save(uid, this.pending.id, draft, borrow);

      if (result.status !== 'success') {
        const messages = {
          offline: MESSAGES.networkRequired,
          unknown: MESSAGES.unknownResult,
          failed: MESSAGES.saveFailed,
        };
        this.error.set(messages[result.status]);
        if (result.status === 'failed' && this.askNewDate()) this.error.set('');
      } else if (result.value.kind === 'short') {
        this.short.set(result.value);
        void this.load();
        this.sourceId.set('');
      } else {
        this.pending = null;
        this.success.set(MESSAGES.writeSuccess);
        this.cancelBorrow();
        this.amount.set(null);
        this.note.set('');
        void this.load();
      }
    } catch {
      this.cancelBorrow();
      this.error.set(MESSAGES.saveFailed);
      void this.load();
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
    const view = await runDelete(() => this.deleteService.deleteExpense(uid, item.id));
    this.deleteError.set(view.error);
    this.shortfalls.set(view.shortfalls);
    if (view.reload) await this.load();
    this.busy.set(false);
  }
}
