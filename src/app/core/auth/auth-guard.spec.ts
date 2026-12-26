import { TestBed } from '@angular/core/testing';
import {
  ActivatedRouteSnapshot,
  Router,
  RouterStateSnapshot,
  provideRouter,
} from '@angular/router';
import { ToastController } from '@ionic/angular';
import { FIREBASE_AUTH } from '../firebase/firebase';
import { MESSAGES } from '../messages';
import { authGuard } from './auth-guard';
import { AuthService } from './auth-service';

describe('authGuard', () => {
  let shown: string[] = [];

  async function run(currentUser: object | null, errorCode?: string) {
    shown = [];
    TestBed.configureTestingModule({
      providers: [
        provideRouter([]),
        { provide: FIREBASE_AUTH, useValue: { currentUser, authStateReady: async () => {} } },
        {
          provide: AuthService,
          useValue: {
            ensureProfile: async () => {
              if (errorCode) {
                throw { code: errorCode };
              }
            },
          },
        },
        {
          provide: ToastController,
          useValue: {
            create: async ({ message }: { message: string }) => ({
              present: async () => shown.push(message),
            }),
          },
        },
      ],
    });
    const result = await TestBed.runInInjectionContext(() =>
      authGuard({} as ActivatedRouteSnapshot, { url: '/home' } as RouterStateSnapshot),
    );
    return typeof result === 'boolean'
      ? result
      : TestBed.inject(Router).serializeUrl(result as never);
  }

  it('chưa đăng nhập thì về trang đăng nhập', async () => {
    expect(await run(null)).toBe('/login');
  });

  it('đã đăng nhập và có hồ sơ thì được vào', async () => {
    expect(await run({ uid: 'u1' })).toBe(true);
  });

  it('mất mạng thì không về /login, chỉ báo cần kết nối', async () => {
    expect(await run({ uid: 'u1' }, 'unavailable')).toBe(false);
    expect(shown).toEqual([MESSAGES.networkRequired]);
  });

  it('tạo hồ sơ lỗi thì về trang đăng nhập', async () => {
    expect(await run({ uid: 'u1' }, 'moneyjar/profile-create-failed')).toBe('/login');
  });
});
