import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { FIREBASE_AUTH } from '../firebase/firebase';
import { AdminSession } from './admin-session';

// Trang quản trị: chỉ phiên Admin hợp lệ, người dùng thường về Trang chủ
export const adminGuard: CanActivateFn = async () => {
  const auth = inject(FIREBASE_AUTH);
  const router = inject(Router);
  const adminSession = inject(AdminSession);

  await auth.authStateReady();
  if (!auth.currentUser) return router.createUrlTree(['/login']);

  try {
    const kind = await adminSession.kind(auth.currentUser);
    if (kind === 'admin') return true;
    return router.createUrlTree([kind === 'user' ? '/home' : '/login']);
  } catch {
    return router.createUrlTree(['/login']);
  }
};
