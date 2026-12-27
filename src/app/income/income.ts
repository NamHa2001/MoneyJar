import { addIcons } from 'ionicons';
import {
  arrowDown,
  calendarOutline,
  checkmark,
  closeOutline,
  createOutline,
  searchOutline,
  timeOutline,
  walletOutline,
} from 'ionicons/icons';
import { Component, computed, effect, inject, signal } from '@angular/core';
import { QueryDocumentSnapshot } from 'firebase/firestore';
import {
  IonButton,
  IonContent,
  IonIcon,
  IonImg,
  IonInput,
  IonItem,
  IonLabel,
  IonList,
} from '@ionic/angular';
import { AuthService } from '../core/auth/auth-service';
import { DeleteService, Shortfall } from '../core/delete/delete.service';
import { runDelete } from '../core/delete/run-delete';
import { MESSAGES } from '../core/messages';
import { NetworkStatus } from '../core/network/network-status';
import { MAX_AMOUNT, MIN_AMOUNT, NOTE_MAX_LENGTH, SOURCE_MAX_LENGTH } from '../core/models/limits';
import { Income } from '../core/models';
import { vietnamDayKey } from '../core/time/date';
import { ConfirmSheet } from '../shared/components/confirm-sheet/confirm-sheet';
import { MoneyInput } from '../shared/components/money-input/money-input';
import { DayMonthPipe } from '../shared/pipes/day-month.pipe';
import { VndPipe } from '../shared/pipes/vnd.pipe';
import { IncomeDraft, invalidField } from './income-draft';
import { searchIncomes } from './income-search';
import { AllocationRow, IncomeService } from './income.service';

@Component({
  selector: 'app-income',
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
    MoneyInput,
    DayMonthPipe,
    VndPipe,
  ],
  templateUrl: './income.html',
})
export class IncomePage {
  constructor() {
    addIcons({
      arrowDown,
      calendarOutline,
      checkmark,
      closeOutline,
      createOutline,
      searchOutline,
      timeOutline,
      walletOutline,
    });
    // Nhập số tiền hợp lệ thì hiện bảng phân bổ để người dùng xem trước khi lưu (SRS 7.2)
    effect((onCleanup) => {
      const amount = this.amount();
      if (amount === null || amount < MIN_AMOUNT || amount > MAX_AMOUNT) {
        this.table.set([]);
        this.tableAmount = null;
        return;
      }
      const timer = setTimeout(() => void this.preview(amount), 300);
      onCleanup(() => clearTimeout(timer));
    });
  }

  private readonly authService = inject(AuthService);
  private readonly incomeService = inject(IncomeService);
  private readonly deleteService = inject(DeleteService);
  private readonly network = inject(NetworkStatus);

  readonly sourceMax = SOURCE_MAX_LENGTH;
  readonly noteMax = NOTE_MAX_LENGTH;
  readonly today = vietnamDayKey(new Date());
  readonly monthStart = `${this.today.slice(0, 7)}-01`;

  readonly source = signal('');
  readonly amount = signal<number | null>(null);
  readonly date = signal(this.today);
  readonly note = signal('');
  readonly busy = signal(false);
  readonly error = signal('');
  readonly success = signal('');
  readonly newDate = signal('');
  readonly table = signal<AllocationRow[]>([]);
  // Số tiền ứng với bảng đang hiện
  private tableAmount: number | null = null;

  readonly currentMonth = this.today.slice(0, 7);
  readonly month = signal(this.currentMonth);
  readonly from = signal('');
  readonly to = signal('');
  readonly keyword = signal('');
  // Mở ô Từ ngày, Đến ngày
  readonly showDates = signal(false);
  readonly items = signal<(Income & { id: string })[]>([]);
  readonly visible = computed(() => searchIncomes(this.items(), this.keyword()));
  readonly cursor = signal<QueryDocumentSnapshot<Income> | null>(null);
  readonly loading = signal(false);
  readonly loadError = signal('');
  readonly loadMoreHint = MESSAGES.loadMoreToSearch;
  readonly messages = MESSAGES;

  // Khoản thu đang chờ xác nhận xóa
  readonly removing = signal<string | null>(null);
  readonly deleteError = signal('');
  readonly shortfalls = signal<Shortfall[]>([]);

  // Bỏ kết quả của lần tải cũ khi bộ lọc đã đổi
  private request = 0;

  // Cùng nội dung thì gửi lại cùng ID, tránh ghi trùng
  private pending: { key: string; id: string } | null = null;

  text(event: { detail: { value?: string | number | null } }): string {
    return String(event.detail.value ?? '');
  }

  // Ionic giữ trang trong bộ nhớ nên tải lại mỗi lần mở
  ionViewWillEnter(): void {
    void this.load();
  }

  // Đổi tháng thì bỏ lọc ngày của tháng cũ
  selectMonth(month: string): void {
    this.month.set(month || this.currentMonth);
    this.filter('', '');
  }

  filter(from: string, to: string): void {
    this.from.set(from);
    this.to.set(to);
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
      const page = await this.incomeService.history(
        uid,
        this.month(),
        this.from(),
        this.to(),
        after,
      );
      if (request !== this.request) return;
      this.items.update((items) => [...items, ...page.items]);
      this.cursor.set(page.cursor);
    } catch {
      if (request === this.request) this.loadError.set(MESSAGES.loadFailed);
    } finally {
      if (request === this.request) this.loading.set(false);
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

  private async preview(amount: number): Promise<void> {
    const uid = this.authService.currentUser?.uid;
    if (!uid || !this.network.online()) return;
    try {
      const table = await this.incomeService.preview(uid, amount);
      // Bỏ kết quả cũ nếu số tiền đã đổi trong lúc chờ
      if (this.amount() !== amount) return;
      this.table.set(table);
      this.tableAmount = amount;
    } catch {
      // Lỗi đọc bảng thì để lúc bấm Lưu báo
    }
  }

  async save(): Promise<void> {
    this.success.set('');
    this.newDate.set('');
    if (!this.busy() && this.askNewDate()) return;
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
      // Bảng chưa hiện hoặc không khớp số tiền thì hiện bảng trước, chưa ghi
      if (this.tableAmount !== draft.amount || !this.table().length) {
        // preview đọc máy chủ nên phải báo mất mạng trước
        if (!this.network.online()) {
          this.error.set(MESSAGES.networkRequired);
          return;
        }
        this.table.set(await this.incomeService.preview(uid, draft.amount!));
        this.tableAmount = draft.amount;
        return;
      }
      if (this.pending?.key !== key) {
        this.pending = { key, id: this.incomeService.newIncomeId(uid) };
      }
      const result = await this.incomeService.save(uid, this.pending.id, draft, this.table());

      if (result.status === 'success' && result.value) {
        this.table.set(result.value);
        this.error.set(MESSAGES.allocationChanged);
      } else if (result.status === 'success') {
        this.table.set([]);
        this.tableAmount = null;
        this.pending = null;
        this.success.set(MESSAGES.writeSuccess);
        this.source.set('');
        this.amount.set(null);
        this.note.set('');
        void this.load();
      } else {
        this.error.set(
          result.status === 'offline'
            ? MESSAGES.networkRequired
            : result.status === 'unknown'
              ? MESSAGES.unknownResult
              : MESSAGES.saveFailed,
        );
        if (result.status === 'failed' && this.askNewDate()) this.error.set('');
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
    const id = this.removing();
    this.removing.set(null);
    if (!uid || !id || this.busy()) return;

    this.deleteError.set('');
    this.shortfalls.set([]);
    this.busy.set(true);
    const view = await runDelete(() => this.deleteService.deleteIncome(uid, id));
    this.deleteError.set(view.error);
    this.shortfalls.set(view.shortfalls);
    if (view.reload) await this.load();
    this.busy.set(false);
  }
}
