import { Timestamp } from 'firebase/firestore';
import { DayMonthPipe } from './day-month.pipe';

describe('DayMonthPipe', () => {
  const pipe = new DayMonthPipe();
  // 18:00 UTC ngày 24/12 là 01:00 ngày 25/12 ở Việt Nam
  const date = new Date('2026-12-24T18:00:00Z');

  it('nhận Timestamp và hiện dd/MM theo giờ Việt Nam', () => {
    expect(pipe.transform(Timestamp.fromDate(date))).toBe('25/12');
  });

  it('nhận Date và hiện dd/MM theo giờ Việt Nam', () => {
    expect(pipe.transform(date)).toBe('25/12');
  });

  it('trả chuỗi rỗng khi chưa có ngày', () => {
    expect(pipe.transform(null)).toBe('');
    expect(pipe.transform(undefined)).toBe('');
  });
});
