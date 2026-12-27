import { Component, computed, inject, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import {
  IonButton,
  IonCard,
  IonContent,
  IonIcon,
  IonImg,
  IonProgressBar,
  NavController,
} from '@ionic/angular';
import { addIcons } from 'ionicons';
import { add, chevronForward, logOutOutline, remove, wallet, walletOutline } from 'ionicons/icons';
import { AuthService } from '../core/auth/auth-service';
import { FIREBASE_AUTH } from '../core/firebase/firebase';
import { registerJarIcons } from '../core/icons';
import { jarStatus } from '../core/logic/jar-status';
import { MESSAGES } from '../core/messages';
import { MonthService } from '../core/month/month.service';
import { NetworkStatus } from '../core/network/network-status';
import { JarDraft } from '../jars/jar-plan';
import { JarService } from '../jars/jar.service';
import { JarArt } from '../shared/components/jar-art/jar-art';
import { NoticeBox } from '../shared/components/notice-box/notice-box';
import { WarningLabel } from '../shared/components/warning-label/warning-label';
import { VndPipe } from '../shared/pipes/vnd.pipe';

@Component({
  selector: 'app-dashboard',
  imports: [
    IonButton,
    IonCard,
    IonContent,
    IonIcon,
    IonImg,
    IonProgressBar,
    JarArt,
    NoticeBox,
    RouterLink,
    VndPipe,
    WarningLabel,
  ],
  templateUrl: './dashboard.html',
  styleUrl: './dashboard.scss',
})
export class DashboardPage {
  private readonly auth = inject(FIREBASE_AUTH);
  private readonly service = inject(JarService);
  private readonly month = inject(MonthService);
  private readonly network = inject(NetworkStatus);
  readonly router = inject(Router);
  private readonly authService = inject(AuthService);
  private readonly nav = inject(NavController);

  readonly jars = signal<JarDraft[] | null>(null);
  readonly notice = signal('');
  // Kết sổ hoặc tải dữ liệu lỗi thì cho thử lại (SRS 7.4)
  readonly canRetry = signal(false);
  readonly total = computed(() => (this.jars() ?? []).reduce((sum, j) => sum + j.balance, 0));
  readonly status = jarStatus;
  // Số hũ không còn ở mức Ổn định
  readonly attention = computed(
    () =>
      (this.jars() ?? []).filter((j) => jarStatus(j.balance, j.availableBudget) !== 'ok').length,
  );
  // Dòng dưới số dư: số hũ và số hũ cần chú ý
  readonly summary = computed(() => {
    const count = this.jars()?.length ?? 0;
    if (!count) return 'Chưa có hũ nào';
    const warn = this.attention();
    return `${count} hũ hoạt động  •  ${warn ? warn + ' hũ cần chú ý' : 'tất cả đều ổn định'}`;
  });

  constructor() {
    addIcons({ add, chevronForward, logOutOutline, remove, wallet, walletOutline });
    registerJarIcons();
  }

  // Phần còn lại so với ngân sách tháng, dùng cho thanh tiến độ
  progress(jar: JarDraft): number {
    return jar.availableBudget > 0
      ? Math.min(1, Math.max(0, jar.balance / jar.availableBudget))
      : 0;
  }

  // navigateRoot bỏ các trang đang giữ trong bộ nhớ, không để lộ số dư của tài khoản cũ
  async logout(): Promise<void> {
    await this.authService.logout();
    await this.nav.navigateRoot('/login');
  }

  // Ionic giữ lại trang cũ nên tải lại mỗi lần vào trang, không dùng ngOnInit
  async ionViewWillEnter(): Promise<void> {
    this.notice.set('');
    this.canRetry.set(false);
    await this.auth.authStateReady();
    const uid = this.auth.currentUser?.uid;
    if (!uid) return;
    if (!this.network.online()) {
      this.notice.set(MESSAGES.networkRequired);
      return;
    }
    try {
      // Kết sổ trước khi đọc hũ để hiện đúng ngân sách tháng mới. Admin không vào được trang này.
      const rollover = await this.month.ensureCurrentMonth(uid);
      const plan = await this.service.loadPlan(uid);
      this.jars.set(plan.drafts.filter((j) => j.isActive));
      if (rollover.status !== 'success') this.showLoadError();
    } catch {
      this.showLoadError();
    }
  }

  private showLoadError(): void {
    this.notice.set(MESSAGES.loadFailed);
    this.canRetry.set(true);
  }
}
