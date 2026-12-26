import { TestBed } from '@angular/core/testing';
import { User } from 'firebase/auth';
import { FIREBASE_AUTH, FIRESTORE } from '../firebase/firebase';
import { MESSAGES } from '../messages';
import { WriteService } from '../write/write.service';
import { authErrorMessage } from './auth-error';
import { AuthService } from './auth-service';

describe('AuthService.ensureProfile', () => {
  async function message(status: string): Promise<string | null> {
    TestBed.configureTestingModule({
      providers: [
        { provide: FIREBASE_AUTH, useValue: {} },
        { provide: FIRESTORE, useValue: {} },
        { provide: WriteService, useValue: { runWrite: async () => ({ status }) } },
      ],
    });
    try {
      await TestBed.inject(AuthService).ensureProfile({ uid: 'u1' } as User);
      return null;
    } catch (error) {
      return authErrorMessage(error);
    }
  }

  it('ghi thành công thì không lỗi', async () => {
    expect(await message('success')).toBeNull();
  });

  it('mất mạng thì báo cần kết nối', async () => {
    expect(await message('offline')).toBe(MESSAGES.networkRequired);
  });

  it('unknown và failed thì báo tạo hồ sơ lỗi', async () => {
    expect(await message('unknown')).toBe(MESSAGES.profileCreateFailed);
    TestBed.resetTestingModule();
    expect(await message('failed')).toBe(MESSAGES.profileCreateFailed);
  });
});
