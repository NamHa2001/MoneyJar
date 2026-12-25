import { MESSAGES } from '../messages';
import { authErrorMessage, toProfileError } from './auth-error';

describe('authErrorMessage', () => {
  const message = (code: string, installedApp = false) =>
    authErrorMessage({ code }, installedApp);

  it('đổi mã lỗi đăng nhập, đăng ký sang câu tiếng Việt', () => {
    expect(message('auth/invalid-credential')).toBe(MESSAGES.loginFailed);
    expect(message('auth/email-already-in-use')).toBe(MESSAGES.registerFailed);
    expect(message('auth/network-request-failed')).toBe(MESSAGES.networkRequired);
    expect(message('deadline-exceeded')).toBe(MESSAGES.networkRequired);
  });

  it('người dùng tự đóng popup thì không báo gì', () => {
    expect(message('auth/popup-closed-by-user')).toBeNull();
  });

  it('popup bị chặn báo khác nhau giữa trình duyệt và PWA', () => {
    expect(message('auth/popup-blocked')).toBe(MESSAGES.popupBlocked);
    expect(message('auth/popup-blocked', true)).toBe(MESSAGES.googleOpenInBrowser);
  });

  it('phân biệt lỗi tạo hồ sơ và lỗi lạ', () => {
    expect(message('moneyjar/profile-create-failed')).toBe(MESSAGES.profileCreateFailed);
    expect(message('auth/internal-error')).toBe(MESSAGES.authFailed);
  });

  it('lỗi tạo hồ sơ được gắn mã riêng, lỗi mạng giữ nguyên', () => {
    const offline = { code: 'unavailable' };

    expect(toProfileError(offline)).toBe(offline);
    expect(authErrorMessage(toProfileError({ code: 'permission-denied' }))).toBe(
      MESSAGES.profileCreateFailed,
    );
  });
});