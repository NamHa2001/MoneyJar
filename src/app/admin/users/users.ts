import { Component, inject, signal } from '@angular/core';
import { QueryDocumentSnapshot } from 'firebase/firestore';
import { IonButton, IonContent, IonIcon, IonImg, IonInput, IonSpinner } from '@ionic/angular';
import { addIcons } from 'ionicons';
import { downloadOutline, peopleOutline, searchOutline } from 'ionicons/icons';
import { FIREBASE_AUTH } from '../../core/firebase/firebase';
import { MESSAGES } from '../../core/messages';
import { UserProfile } from '../../core/models';
import { NetworkStatus } from '../../core/network/network-status';
import { vietnamMonthKey } from '../../core/time/month-key';
import { ConfirmSheet } from '../../shared/components/confirm-sheet/confirm-sheet';
import { NoticeBox } from '../../shared/components/notice-box/notice-box';
import { UserAdminService, UserRow } from './user-admin.service';
import { buildCsv } from './user-csv';

const dateFormat = new Intl.DateTimeFormat('vi-VN', {
  day: '2-digit',
  month: '2-digit',
  year: 'numeric',
  timeZone: 'Asia/Ho_Chi_Minh',
});

@Component({
  selector: 'app-users',
  imports: [ConfirmSheet, IonButton, IonContent, IonIcon, IonImg, IonInput, IonSpinner, NoticeBox],
  templateUrl: './users.html',
  styleUrl: './users.scss',
})
export class UsersPage {
  private readonly auth = inject(FIREBASE_AUTH);
  private readonly service = inject(UserAdminService);
  readonly network = inject(NetworkStatus);

  readonly messages = MESSAGES;
  readonly currentMonth = vietnamMonthKey(new Date());

  readonly total = signal<number | null>(null);
  readonly rows = signal<UserRow[]>([]);
  readonly month = signal('');
  readonly keyword = signal('');
  readonly loading = signal(false);
  readonly busy = signal(false);
  readonly error = signal('');
  readonly hasMore = signal(false);
  // Người đang chờ xác nhận đổi quyền
  readonly changing = signal<UserRow | null>(null);
  private cursor: QueryDocumentSnapshot<UserProfile> | null = null;

  constructor() {
    addIcons({ downloadOutline, peopleOutline, searchOutline });
  }

  // Chữ viết tắt trên ô tròn, ví dụ Nguyễn Văn A thành NA
  initials(row: UserRow): string {
    const words = row.displayName.split(/\s+/).filter(Boolean);
    const picked = words.length > 1 ? [words[0], words[words.length - 1]] : words.slice(0, 1);
    return picked
      .map((w) => w[0])
      .join('')
      .toUpperCase();
  }

  get myUid(): string | undefined {
    return this.auth.currentUser?.uid;
  }

  // Ionic giữ lại trang cũ nên tải lại mỗi lần vào trang
  async ionViewWillEnter(): Promise<void> {
    await this.auth.authStateReady();
    await this.reload();
  }

  text(event: { detail: { value?: string | number | null } }): string {
    return String(event.detail.value ?? '');
  }

  // Đổi bộ lọc hoặc từ khóa thì tải lại từ trang đầu
  async reload(): Promise<void> {
    this.cursor = null;
    this.rows.set([]);
    this.hasMore.set(false);
    if (!this.network.online()) {
      this.error.set(MESSAGES.networkRequired);
      return;
    }
    try {
      this.total.set(await this.service.total());
    } catch {
      this.error.set(MESSAGES.loadFailed);
      return;
    }
    await this.load();
  }

  async load(): Promise<void> {
    if (this.loading()) return;
    this.loading.set(true);
    this.error.set('');
    try {
      const page = await this.service.page(this.filter(), this.cursor);
      // Loại trùng theo UID khi nối trang
      const seen = new Set(this.rows().map((r) => r.uid));
      this.rows.update((list) => [...list, ...page.rows.filter((r) => !seen.has(r.uid))]);
      this.cursor = page.cursor;
      this.hasMore.set(page.cursor !== null);
    } catch {
      this.error.set(MESSAGES.loadFailed);
    } finally {
      this.loading.set(false);
    }
  }

  setMonth(value: string): void {
    this.month.set(value);
    void this.reload();
  }

  setKeyword(value: string): void {
    this.keyword.set(value);
    void this.reload();
  }

  date(row: UserRow): string {
    return row.createdAt ? dateFormat.format(row.createdAt) : '';
  }

  async changeRole(): Promise<void> {
    const row = this.changing();
    if (!row || this.busy()) return;
    if (!this.network.online()) {
      this.error.set(MESSAGES.networkRequired);
      this.changing.set(null);
      return;
    }
    this.busy.set(true);
    const role = row.role === 'admin' ? 'user' : 'admin';
    try {
      await this.service.setRole(row.uid, role);
      this.rows.update((list) => list.map((r) => (r.uid === row.uid ? { ...r, role } : r)));
    } catch {
      this.error.set(MESSAGES.saveFailed);
    } finally {
      this.busy.set(false);
      this.changing.set(null);
    }
  }

  // Xuất toàn bộ người dùng khớp bộ lọc
  async exportCsv(): Promise<void> {
    if (this.busy()) return;
    if (!this.network.online()) {
      this.error.set(MESSAGES.networkRequired);
      return;
    }
    this.busy.set(true);
    try {
      const rows = await this.service.all(this.filter());
      const csv = buildCsv(
        ['Họ và tên', 'Email', 'Ngày đăng ký'],
        rows.map((r) => [r.displayName, r.email, this.date(r)]),
      );
      const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }));
      const link = document.createElement('a');
      link.href = url;
      link.download = 'nguoi-dung.csv';
      link.click();
      URL.revokeObjectURL(url);
    } catch {
      this.error.set(MESSAGES.loadFailed);
    } finally {
      this.busy.set(false);
    }
  }

  private filter() {
    return { month: this.month(), keyword: this.keyword() };
  }
}
