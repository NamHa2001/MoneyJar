import { TestBed } from '@angular/core/testing';
import { NavController } from '@ionic/angular';
import { AuthService } from '../core/auth/auth-service';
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
});
