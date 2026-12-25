import { TestBed } from '@angular/core/testing';
import {
  ActivatedRouteSnapshot,
  Router,
  RouterStateSnapshot,
  provideRouter,
} from '@angular/router';
import { FIREBASE_AUTH } from '../firebase/firebase';
import { authGuard } from './auth-guard';
import { AuthService } from './auth-service';

describe('authGuard', () => {
  async function run(currentUser: object | null, profileFails = false) {
    TestBed.configureTestingModule({
      providers: [
        provideRouter([]),
        { provide: FIREBASE_AUTH, useValue: { currentUser, authStateReady: async () => {} } },
        {
          provide: AuthService,
          useValue: {
            ensureProfile: async () => {
              if (profileFails) {
                throw new Error('lỗi ghi hồ sơ');
              }
            },
          },
        },
      ],
    });
    const result = await TestBed.runInInjectionContext(() =>
      authGuard({} as ActivatedRouteSnapshot, {} as RouterStateSnapshot),
    );
    return result === true ? true : TestBed.inject(Router).serializeUrl(result as never);
  }

  it('chưa đăng nhập thì về trang đăng nhập', async () => {
    expect(await run(null)).toBe('/login');
  });

  it('đã đăng nhập và có hồ sơ thì được vào', async () => {
    expect(await run({ uid: 'u1' })).toBe(true);
  });

  it('không tạo được hồ sơ thì không cho vào', async () => {
    expect(await run({ uid: 'u1' }, true)).toBe('/login');
  });
});
