import { buildDisplayName, buildSearchKeys, vietnamMonthKey } from './profile-fields';

describe('profile-fields', () => {
  it('tạo tiền tố không dấu từ họ tên và email', () => {
    const keys = buildSearchKeys('Đỗ  An', 'Duy@x.vn');
    expect(keys).toContain('d');
    expect(keys).toContain('do an');
    expect(keys).toContain('duy@x.vn');
    expect(new Set(keys).size).toBe(keys.length);
  });

  it('lấy phần trước @ khi không có tên và cắt còn 60 ký tự', () => {
    expect(buildDisplayName('  ', 'duy@x.vn')).toBe('duy');
    expect(buildDisplayName('a'.repeat(70), 'duy@x.vn').length).toBe(60);
  });

  it('tính tháng theo giờ Việt Nam', () => {
    expect(vietnamMonthKey(new Date('2026-12-31T18:00:00Z'))).toBe('2027-01');
  });
});
