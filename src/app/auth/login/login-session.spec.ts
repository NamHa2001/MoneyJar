import { TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { AdminSession } from '../../core/admin/admin-session';
import { AuthService } from '../../core/auth/auth-service';
import { MESSAGES } from '../../core/messages';
import { LoginPage } from './login';

describe('LoginPage khi đã đăng nhập', () => {
  async function enter(profileFails: boolean) {
    const visited: string[] = [];
    const user = { uid: 'u1' };
    TestBed.configureTestingModule({
      providers: [
        { provide: AdminSession, useValue: { kind: async () => 'user' } },
        { provide: Router, useValue: { navigateByUrl: async (url: string) => visited.push(url) } },
        {
          provide: AuthService,
          useValue: {
            currentUser: user,
            restoreSession: async () => user,
            ensureProfile: async () => {
              if (profileFails) {
                throw { code: 'moneyjar/profile-create-failed' };
              }
            },
          },
        },
      ],
    });
    const page = TestBed.createComponent(LoginPage).componentInstance;
    await page.ionViewWillEnter();
    return { page, visited };
  }

  it('có hồ sơ thì chuyển thẳng về /home', async () => {
    const { visited } = await enter(false);
    expect(visited).toEqual(['/home']);
  });

  it('tạo hồ sơ lỗi thì hiện nút thử lại', async () => {
    const { page, visited } = await enter(true);
    expect(page.retry()).toBe(true);
    expect(page.error()).toBe(MESSAGES.profileCreateFailed);
    expect(visited).toEqual([]);
  });
});
