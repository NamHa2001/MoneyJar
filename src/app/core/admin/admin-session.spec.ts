import { homeUrl, sessionKind } from './admin-session';

describe('sessionKind', () => {
  it('hồ sơ user luôn là trang cá nhân', () => {
    expect(sessionKind('user', 'google.com', true)).toBe('user');
    expect(sessionKind(undefined, 'password', false)).toBe('user');
  });

  it('Admin đăng nhập Google đã xác minh email thì vào trang quản trị', () => {
    expect(sessionKind('admin', 'google.com', true)).toBe('admin');
    expect(homeUrl('admin')).toBe('/admin/users');
  });

  it('Admin dùng mật khẩu hoặc Google chưa xác minh thì bị chặn', () => {
    expect(sessionKind('admin', 'password', true)).toBe('blocked');
    expect(sessionKind('admin', 'google.com', false)).toBe('blocked');
  });
});
