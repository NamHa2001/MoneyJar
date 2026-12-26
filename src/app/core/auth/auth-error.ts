import { MESSAGES } from '../messages';

const NETWORK_CODES = ['auth/network-request-failed', 'unavailable', 'deadline-exceeded'];

const errorCode = (error: unknown) => (error as { code?: string } | null)?.code ?? '';

// Lỗi mạng giữ nguyên, lỗi khác khi tạo hồ sơ thì gắn mã riêng
export function toProfileError(error: unknown): unknown {
  if (NETWORK_CODES.includes(errorCode(error))) {
    return error;
  }
  return Object.assign(new Error('profile create failed', { cause: error }), {
    code: 'moneyjar/profile-create-failed',
  });
}

// Đổi mã lỗi Firebase sang câu tiếng Việt. Trả null nghĩa là không cần báo gì.
export function authErrorMessage(error: unknown, installedApp = false): string | null {
  const code = errorCode(error);

  if (NETWORK_CODES.includes(code)) {
    return MESSAGES.networkRequired;
  }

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
    case 'moneyjar/profile-create-failed':
      return MESSAGES.profileCreateFailed;
    default:
      return MESSAGES.authFailed;
  }
}
