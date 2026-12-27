import { TestBed } from '@angular/core/testing';
import {
  ActivatedRouteSnapshot,
  Router,
  RouterStateSnapshot,
  provideRouter,
} from '@angular/router';
import { FIREBASE_AUTH } from '../firebase/firebase';
import { adminGuard } from './admin-guard';
import { AdminSession, SessionKind } from './admin-session';

describe('adminGuard', () => {
  async function run(currentUser: object | null, kind: SessionKind) {
    TestBed.configureTestingModule({
      providers: [
        provideRouter([]),
        { provide: FIREBASE_AUTH, useValue: { currentUser, authStateReady: async () => {} } },
        { provide: AdminSession, useValue: { kind: async () => kind } },
      ],
    });
    const result = await TestBed.runInInjectionContext(() =>
      adminGuard({} as ActivatedRouteSnapshot, { url: '/admin/users' } as RouterStateSnapshot),
    );
    return typeof result === 'boolean'
      ? result
      : TestBed.inject(Router).serializeUrl(result as never);
  }

  it('chưa đăng nhập thì về trang đăng nhập', async () => {
    expect(await run(null, 'user')).toBe('/login');
  });

  it('Admin hợp lệ thì được vào', async () => {
    expect(await run({ uid: 'a1' }, 'admin')).toBe(true);
  });

  it('người dùng thường thì về Trang chủ', async () => {
    expect(await run({ uid: 'u1' }, 'user')).toBe('/home');
  });

  it('Admin chưa đăng nhập Google đã xác minh thì về trang đăng nhập', async () => {
    expect(await run({ uid: 'a1' }, 'blocked')).toBe('/login');
  });
});
