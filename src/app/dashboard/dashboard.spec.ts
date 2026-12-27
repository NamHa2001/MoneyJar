import { TestBed } from '@angular/core/testing';
import { NavController } from '@ionic/angular';
import { AuthService } from '../core/auth/auth-service';
import { FIREBASE_AUTH } from '../core/firebase/firebase';
import { MonthService } from '../core/month/month.service';
import { NetworkStatus } from '../core/network/network-status';
import { JarService } from '../jars/jar.service';
import { DashboardPage } from './dashboard';

describe('DashboardPage', () => {
  it('should create', () => {
    const fixture = TestBed.createComponent(DashboardPage);
    expect(fixture.componentInstance).toBeTruthy();
  });

  it('đăng xuất xong mới về trang đăng nhập', async () => {
    const calls: string[] = [];
    TestBed.overrideProvider(AuthService, {
      useValue: { logout: async () => void calls.push('logout') },
    });
    TestBed.overrideProvider(NavController, {
      useValue: { navigateRoot: async (url: string) => calls.push(url) },
    });
    const fixture = TestBed.createComponent(DashboardPage);

    await fixture.componentInstance.logout();

    expect(calls).toEqual(['logout', '/login']);
  });

  it('kết sổ tháng trước rồi mới đọc hũ', async () => {
    const calls: string[] = [];
    TestBed.overrideProvider(FIREBASE_AUTH, {
      useValue: { authStateReady: async () => {}, currentUser: { uid: 'u1' } },
    });
    TestBed.overrideProvider(NetworkStatus, { useValue: { online: () => true } });
    TestBed.overrideProvider(MonthService, {
      useValue: {
        ensureCurrentMonth: async (uid: string) => {
          calls.push('month ' + uid);
          return { status: 'success', value: true };
        },
      },
    });
    TestBed.overrideProvider(JarService, {
      useValue: {
        loadPlan: async (uid: string) => {
          calls.push('plan ' + uid);
          return { drafts: [] };
        },
      },
    });
    const fixture = TestBed.createComponent(DashboardPage);

    await fixture.componentInstance.ionViewWillEnter();

    expect(calls).toEqual(['month u1', 'plan u1']);
  });

  it('kết sổ lỗi thì hiện nút Thử lại, thử lại được thì ẩn', async () => {
    let status = 'failed';
    TestBed.overrideProvider(FIREBASE_AUTH, {
      useValue: { authStateReady: async () => {}, currentUser: { uid: 'u1' } },
    });
    TestBed.overrideProvider(NetworkStatus, { useValue: { online: () => true } });
    TestBed.overrideProvider(MonthService, {
      useValue: { ensureCurrentMonth: async () => ({ status }) },
    });
    TestBed.overrideProvider(JarService, { useValue: { loadPlan: async () => ({ drafts: [] }) } });
    const page = TestBed.createComponent(DashboardPage).componentInstance;

    await page.ionViewWillEnter();
    expect(page.canRetry()).toBe(true);

    status = 'success';
    await page.ionViewWillEnter();
    expect(page.canRetry()).toBe(false);
  });
});
