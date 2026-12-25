import { MESSAGES } from '../messages';

// Đổi mã lỗi Firebase sang câu tiếng Việt. Trả null nghĩa là không cần báo gì.
export function authErrorMessage(error: unknown, installedApp = false): string | null {
  const code = (error as { code?: string } | null)?.code ?? '';

  switch (code) {
    case 'auth/popup-closed-by-user':
    case 'auth/cancelled-popup-request':
      return null;
    case 'auth/popup-blocked':
    case 'auth/operation-not-supported-in-this-environment':
      // PWA đã cài thì phải mở bằng trình duyệt
      return installedApp ? MESSAGES.googleOpenInBrowser : MESSAGES.popupBlocked;
    case 'auth/email-already-in-use':
      return MESSAGES.registerFailed;
    case 'auth/account-exists-with-different-credential':
      return MESSAGES.useEmailPassword;
    case 'auth/invalid-credential':
    case 'auth/wrong-password':
    case 'auth/user-not-found':
      return MESSAGES.loginFailed;
    case 'auth/invalid-email':
      return MESSAGES.invalidEmail;
    case 'auth/weak-password':
      return MESSAGES.shortPassword;
    case 'moneyjar/invalid-display-name':
      return MESSAGES.invalidDisplayName;
    case 'auth/network-request-failed':
    case 'unavailable':
      return MESSAGES.networkRequired;
  }

  // Mã Firestore không có dấu "/", trong đăng nhập chỉ xảy ra khi tạo hồ sơ
  if (code && !code.includes('/')) {
    return MESSAGES.profileCreateFailed;
  }
  return MESSAGES.authFailed;
}
