import { addDays, vietnamStartOfDay } from '../time/date';
import { forecastJar, maxSpendPerDay } from './forecast';

const now = vietnamStartOfDay('2027-03-10');
const on = (day: string, amount: number) => ({ amount, date: vietnamStartOfDay(day) });

describe('forecastJar', () => {
  it('AC-07, AC-33: chi 70.000 trong 7 ngày, số dư 210.000 thì còn 21 ngày, cạn 30/03', () => {
    const expenses = [0, 1, 2, 3, 4, 5, 6].map((i) => on(addDays('2027-03-10', -i), 10_000));
    expect(forecastJar(210_000, expenses, now)).toEqual({
      kind: 'days',
      daysRemaining: 21,
      runOutDay: '2027-03-30',
    });
  });

  it('luôn chia cho 7 kể cả người dùng mới', () => {
    expect(forecastJar(20_000, [on('2027-03-10', 70_000)], now)).toMatchObject({
      daysRemaining: 2,
    });
  });

  it('bỏ khoản chi cũ hơn 7 ngày', () => {
    expect(forecastJar(1_000, [on('2027-03-03', 5_000)], now)).toEqual({ kind: 'noData' });
    expect(forecastJar(1_000, [on('2027-03-04', 7_000)], now)).toMatchObject({ kind: 'days' });
  });

  it('số dư 0 thì chỉ là hết tiền', () => {
    expect(forecastJar(0, [], now)).toEqual({ kind: 'empty' });
  });

  it('trên 365 ngày là hơn 1 năm', () => {
    expect(forecastJar(365_000, [on('2027-03-10', 7_000)], now)).toMatchObject({
      daysRemaining: 365,
    });
    expect(forecastJar(365_001, [on('2027-03-10', 7_000)], now)).toEqual({
      kind: 'moreThanOneYear',
    });
  });

  it('mức chi tối đa mỗi ngày làm tròn xuống', () => {
    expect(maxSpendPerDay(210_000, now)).toBe(9_545);
    expect(maxSpendPerDay(5_000, vietnamStartOfDay('2027-03-31'))).toBe(5_000);
  });
});
