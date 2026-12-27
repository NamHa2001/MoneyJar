import { Component, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { NavigationEnd, Router, RouterLink, RouterLinkActive } from '@angular/router';
import {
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
  homeOutline,
  logOutOutline,
  statsChartOutline,
  wallet,
  walletOutline,
} from 'ionicons/icons';
import { filter, map } from 'rxjs';
import { AuthService } from '../core/auth/auth-service';

// Các trang chính, dùng cho menu trái (máy tính) và thanh tab dưới (điện thoại)
const PAGES = [
  { url: '/home', label: 'Trang chủ', icon: 'home-outline' },
  { url: '/jars', label: 'Hũ', icon: 'wallet-outline' },
  { url: '/income', label: 'Thu nhập', icon: 'arrow-down-circle-outline' },
  { url: '/expense', label: 'Chi tiêu', icon: 'arrow-up-circle-outline' },
  { url: '/stats', label: 'Thống kê', icon: 'stats-chart-outline' },
];

@Component({
  selector: 'app-shell',
  imports: [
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
  readonly router = inject(Router);

  readonly pages = PAGES;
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
      homeOutline,
      logOutOutline,
      statsChartOutline,
      wallet,
      walletOutline,
    });
  }

  isActive(url: string): boolean {
    return this.url().startsWith(url);
  }

  async logout(): Promise<void> {
    await this.authService.logout();
    await this.nav.navigateRoot('/login');
  }
}
