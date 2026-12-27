import { Injectable, inject } from '@angular/core';
import { User, getIdTokenResult } from 'firebase/auth';
import { getDoc } from 'firebase/firestore';
import { FIRESTORE } from '../firebase/firebase';
import { userDoc } from '../firebase/paths';

// user: dùng trang cá nhân; admin: dùng hai trang quản trị;
// blocked: hồ sơ là Admin nhưng phiên không phải Google đã xác minh email (SRS 8, AC-40)
export type SessionKind = 'user' | 'admin' | 'blocked';

export function sessionKind(
  role: string | undefined,
  provider: string | null,
  emailVerified: boolean,
): SessionKind {
  if (role !== 'admin') return 'user';
  return provider === 'google.com' && emailVerified ? 'admin' : 'blocked';
}

// Trang mở sau khi đăng nhập theo loại phiên
export function homeUrl(kind: SessionKind): string {
  return kind === 'admin' ? '/admin/users' : '/home';
}

@Injectable({ providedIn: 'root' })
export class AdminSession {
  private readonly db = inject(FIRESTORE);

  async kind(user: User): Promise<SessionKind> {
    const [profile, token] = await Promise.all([
      getDoc(userDoc(this.db, user.uid)),
      getIdTokenResult(user),
    ]);
    return sessionKind(profile.data()?.role, token.signInProvider, user.emailVerified);
  }
}
