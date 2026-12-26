import {
  addDays,
  daysLeftInMonth,
  isValidTransactionDay,
  vietnamDayKey,
  vietnamStartOfDay,
} from './date';

describe('ngày theo giờ Việt Nam', () => {
  it('đổi ngày lúc 00:00 Việt Nam, tức 17:00 UTC', () => {
    expect(vietnamDayKey(new Date('2027-03-09T16:59:59Z'))).toBe('2027-03-09');
    expect(vietnamDayKey(new Date('2027-03-09T17:00:00Z'))).toBe('2027-03-10');
  });

  it('00:00 của ngày theo giờ Việt Nam', () => {
    expect(vietnamStartOfDay('2027-03-10').toISOString()).toBe('2027-03-09T17:00:00.000Z');
  });

  it('cộng ngày qua tháng và năm', () => {
    expect(addDays('2027-03-10', 20)).toBe('2027-03-30');
    expect(addDays('2026-12-31', 1)).toBe('2027-01-01');
    expect(addDays('2027-03-01', -1)).toBe('2027-02-28');
  });

  it('số ngày còn lại của tháng tính cả hôm nay', () => {
    expect(daysLeftInMonth(vietnamStartOfDay('2027-03-10'))).toBe(22);
    expect(daysLeftInMonth(vietnamStartOfDay('2027-03-31'))).toBe(1);
    expect(daysLeftInMonth(vietnamStartOfDay('2028-02-01'))).toBe(29);
  });

  it('chỉ nhận ngày trong tháng hiện tại và không ở tương lai', () => {
    const now = vietnamStartOfDay('2027-03-10');
    expect(isValidTransactionDay('2027-03-01', now)).toBe(true);
    expect(isValidTransactionDay('2027-03-10', now)).toBe(true);
    expect(isValidTransactionDay('2027-03-11', now)).toBe(false);
    expect(isValidTransactionDay('2027-02-28', now)).toBe(false);
  });
});
