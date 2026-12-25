import { vietnamMonthKey } from './month-key';

describe('vietnamMonthKey', () => {
  it('tính tháng theo giờ Việt Nam', () => {
    expect(vietnamMonthKey(new Date('2026-12-31T18:00:00Z'))).toBe('2027-01');
  });
});
