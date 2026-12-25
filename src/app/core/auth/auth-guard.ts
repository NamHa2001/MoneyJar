import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { FIREBASE_AUTH } from '../firebase/firebase';
import { AuthService } from './auth-service';

export const authGuard: CanActivateFn = async () => {
  const auth = inject(FIREBASE_AUTH);
  const authService = inject(AuthService);
  const router = inject(Router);
  const loginPage = router.createUrlTree(['/login']);

  // Chờ Firebase khôi phục phiên đã ghi nhớ
  await auth.authStateReady();
  if (!auth.currentUser) {
    return loginPage;
  }

  try {
    await authService.ensureProfile(auth.currentUser);
    return true;
  } catch {
    return loginPage;
  }
};
