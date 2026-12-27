import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { ToastController } from '@ionic/angular';
import { AdminSession } from '../admin/admin-session';
import { FIREBASE_AUTH } from '../firebase/firebase';
import { MESSAGES } from '../messages';
import { authErrorMessage } from './auth-error';
import { AuthService } from './auth-service';

export const authGuard: CanActivateFn = async (_route, state) => {
  const auth = inject(FIREBASE_AUTH);
  const authService = inject(AuthService);
  const router = inject(Router);
  const toasts = inject(ToastController);
  const adminSession = inject(AdminSession);

  // Chờ Firebase khôi phục phiên đã ghi nhớ
  await auth.authStateReady();
  if (!auth.currentUser) {
    return router.createUrlTree(['/login']);
  }

  try {
    await authService.ensureProfile(auth.currentUser);
    // SRS 9, AC-40: Admin chỉ dùng hai trang quản trị
    const kind = await adminSession.kind(auth.currentUser);
    if (kind === 'admin') return router.createUrlTree(['/admin/users']);
    if (kind === 'blocked') return router.createUrlTree(['/login']);
    return true;
  } catch (error) {
    // Mất mạng thì vẫn còn phiên, không đưa về /login
    if (authErrorMessage(error) === MESSAGES.networkRequired) {
      const toast = await toasts.create({
        message: MESSAGES.networkRequired,
        buttons: [{ text: 'Thử lại', handler: () => void router.navigateByUrl(state.url) }],
      });
      await toast.present();
      return false;
    }
    // Trang đăng nhập sẽ hiện lỗi tạo hồ sơ và nút thử lại
    return router.createUrlTree(['/login']);
  }
};
