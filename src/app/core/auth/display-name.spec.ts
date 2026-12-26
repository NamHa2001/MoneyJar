import { isValidDisplayName } from './display-name';

describe('isValidDisplayName', () => {
  it('nhận tên từ 1 đến 60 ký tự', () => {
    expect(isValidDisplayName('A')).toBe(true);
    expect(isValidDisplayName('a'.repeat(60))).toBe(true);
  });

  it('từ chối tên trống hoặc quá 60 ký tự', () => {
    expect(isValidDisplayName('   ')).toBe(false);
    expect(isValidDisplayName('a'.repeat(61))).toBe(false);
  });
});
