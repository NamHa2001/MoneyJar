import { MESSAGES } from './messages';

describe('MESSAGES', () => {
  it('should fill values into messages with X', () => {
    expect(MESSAGES.jarsUsed(12)).toBe('Đã dùng 12/50 hũ');
    expect(MESSAGES.jarHidden('Giáo dục')).toBe('Hũ Giáo dục đang ẩn, hãy bật lại hũ trước');
  });
});
