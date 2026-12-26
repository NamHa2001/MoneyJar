import { Component, computed, inject, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import {
  IonButton,
  IonButtons,
  IonContent,
  IonHeader,
  IonTitle,
  IonToolbar,
  NavController,
} from '@ionic/angular';
import { AuthService } from '../core/auth/auth-service';
import { FIREBASE_AUTH } from '../core/firebase/firebase';
import { jarStatus } from '../core/logic/jar-status';
import { MESSAGES } from '../core/messages';
import { NetworkStatus } from '../core/network/network-status';
import { JarDraft } from '../jars/jar-plan';
import { JarService } from '../jars/jar.service';
import { JarCard } from '../shared/components/jar-card/jar-card';
import { NoticeBox } from '../shared/components/notice-box/notice-box';
import { WarningLabel } from '../shared/components/warning-label/warning-label';
import { VndPipe } from '../shared/pipes/vnd.pipe';

@Component({
  selector: 'app-dashboard',
  imports: [
    IonButton,
    IonButtons,
    IonContent,
    IonHeader,
    IonTitle,
    IonToolbar,
    JarCard,
    NoticeBox,
    RouterLink,
    VndPipe,
    WarningLabel,
  ],
  templateUrl: './dashboard.html',
})
export class DashboardPage {
  private readonly auth = inject(FIREBASE_AUTH);
  private readonly service = inject(JarService);
  private readonly network = inject(NetworkStatus);
  readonly router = inject(Router);
  private readonly authService = inject(AuthService);
  private readonly nav = inject(NavController);

  readonly jars = signal<JarDraft[] | null>(null);
  readonly notice = signal('');
  readonly total = computed(() => (this.jars() ?? []).reduce((sum, j) => sum + j.balance, 0));
  readonly status = jarStatus;

  // navigateRoot bỏ các trang đang giữ trong bộ nhớ, không để lộ số dư của tài khoản cũ
  async logout(): Promise<void> {
    await this.authService.logout();
    await this.nav.navigateRoot('/login');
  }

  // Ionic giữ lại trang cũ nên tải lại mỗi lần vào trang, không dùng ngOnInit
  async ionViewWillEnter(): Promise<void> {
    this.notice.set('');
    await this.auth.authStateReady();
    const uid = this.auth.currentUser?.uid;
    if (!uid) return;
    if (!this.network.online()) {
      this.notice.set(MESSAGES.networkRequired);
      return;
    }
    try {
      const plan = await this.service.loadPlan(uid);
      this.jars.set(plan.drafts.filter((j) => j.isActive));
    } catch {
      this.notice.set(MESSAGES.loadFailed);
    }
  }
}
