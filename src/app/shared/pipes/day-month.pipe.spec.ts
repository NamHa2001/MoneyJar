import { Timestamp } from 'firebase/firestore';
import { DayMonthPipe } from './day-month.pipe';

describe('DayMonthPipe', () => {
  const pipe = new DayMonthPipe();

  it('hiện dd/MM theo giờ Việt Nam', () => {
    // 18:00 UTC ngày 24/12 là 01:00 ngày 25/12 ở Việt Nam
    const value = Timestamp.fromDate(new Date('2026-12-24T18:00:00Z'));
    expect(pipe.transform(value)).toBe('25/12');
  });

  it('trả chuỗi rỗng khi chưa có ngày', () => {
    expect(pipe.transform(null)).toBe('');
  });
});