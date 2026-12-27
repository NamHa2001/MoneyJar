import { Component, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import {
  ActivatedRoute,
  NavigationEnd,
  Router,
  RouterLink,
  RouterLinkActive,
} from '@angular/router';
import {
  IonButton,
  IonContent,
  IonIcon,
  IonItem,
  IonLabel,
  IonList,
  IonMenu,
  IonRouterOutlet,
  IonSplitPane,
  IonTabBar,
  IonTabButton,
  NavController,
} from '@ionic/angular';
import { addIcons } from 'ionicons';
import {
  arrowDownCircleOutline,
  arrowUpCircleOutline,
  gridOutline,
  homeOutline,
  logOutOutline,
  peopleOutline,
  statsChartOutline,
  wallet,
  walletOutline,
} from 'ionicons/icons';
import { filter, map } from 'rxjs';
import { AuthService } from '../core/auth/auth-service';
import { FIREBASE_AUTH } from '../core/firebase/firebase';

// Các trang chính, dùng cho menu trái (máy tính) và thanh tab dưới (điện thoại)
const PAGES = [
  { url: '/home', label: 'Trang chủ', icon: 'home-outline' },
  { url: '/jars', label: 'Hũ', icon: 'wallet-outline' },
  { url: '/income', label: 'Thu nhập', icon: 'arrow-down-circle-outline' },
  { url: '/expense', label: 'Chi tiêu', icon: 'arrow-up-circle-outline' },
  { url: '/stats', label: 'Thống kê', icon: 'stats-chart-outline' },
];

// Hai trang quản trị (SRS 3.1)
const ADMIN_PAGES = [
  { url: '/admin/users', label: 'Người dùng', icon: 'people-outline' },
  { url: '/admin/templates', label: 'Bộ hũ mẫu', icon: 'grid-outline' },
];

@Component({
  selector: 'app-shell',
  imports: [
    IonButton,
    IonContent,
    IonIcon,
    IonItem,
    IonLabel,
    IonList,
    IonMenu,
    IonRouterOutlet,
    IonSplitPane,
    IonTabBar,
    IonTabButton,
    RouterLink,
    RouterLinkActive,
  ],
  templateUrl: './shell.html',
  styleUrl: './shell.scss',
  host: { class: 'ion-page' },
})
export class ShellPage {
  private readonly authService = inject(AuthService);
  private readonly nav = inject(NavController);
  private readonly auth = inject(FIREBASE_AUTH);
  readonly router = inject(Router);

  readonly pages = inject(ActivatedRoute).snapshot.data['admin'] ? ADMIN_PAGES : PAGES;
  // Trang đang mở, để tô nút trên thanh tab
  readonly url = toSignal(
    this.router.events.pipe(
      filter((e) => e instanceof NavigationEnd),
      map((e) => e.urlAfterRedirects),
    ),
    { initialValue: this.router.url },
  );

  constructor() {
    addIcons({
      arrowDownCircleOutline,
      arrowUpCircleOutline,
      gridOutline,
      homeOutline,
      logOutOutline,
      peopleOutline,
      statsChartOutline,
      wallet,
      walletOutline,
    });
  }

  // Tên hiện trên thanh trên, chưa có tên thì dùng email
  userName(): string {
    const user = this.auth.currentUser;
    return user?.displayName || user?.email || '';
  }

  isActive(url: string): boolean {
    return this.url().startsWith(url);
  }

  async logout(): Promise<void> {
    await this.authService.logout();
    await this.nav.navigateRoot('/login');
  }
}
