import { Timestamp } from 'firebase/firestore';
import { Expense, Jar, MonthSnapshot } from '../core/models';
import { vietnamStartOfDay } from '../core/time/date';
import { closedMonthStats, currentMonthStats, monthOptions } from './stats';

const jar = (id: string, patch: Partial<Jar> = {}) => ({
  id,
  name: id,
  allocationPercent: 50,
  balance: 210_000,
  availableBudget: 280_000,
  isActive: true,
  hasHistory: true,
  color: '#F97316',
  icon: 'home-outline',
  sortOrder: 0,
  ...patch,
});
const now = vietnamStartOfDay('2027-03-10');
const expense = (jarId: string, amount: number) =>
  ({ jarId, amount, date: Timestamp.fromDate(now) }) as Expense;
const none = { incomes: [], expenses: [], transfers: [] };

describe('thống kê', () => {
  it('AC-33: tổng chi và dự báo tính riêng từng hũ', () => {
    const expenses = [expense('a', 70_000), expense('b', 7_000)];
    const [a, b] = currentMonthStats(
      { ...none, jars: [jar('a'), jar('b')], expenses },
      expenses,
      now,
    );
    expect(a).toMatchObject({ spent: 70_000, forecast: { daysRemaining: 21 } });
    expect(b).toMatchObject({ spent: 7_000, forecast: { daysRemaining: 210 } });
  });

  it('hũ ẩn chỉ hiện khi có giao dịch trong tháng', () => {
    const jars = [jar('a', { isActive: false }), jar('b', { isActive: false })];
    const stats = currentMonthStats({ ...none, jars, expenses: [expense('a', 1)] }, [], now);
    expect(stats.map((s) => [s.id, s.hidden])).toEqual([['a', true]]);
  });

  it('tháng đã kết sổ lấy tên và số chi từ bản chốt', () => {
    const snapshot = {
      jars: { a: { name: 'Tên cũ', availableBudget: 300_000, closingBalance: 60_000 } },
    } as unknown as MonthSnapshot;
    const stats = closedMonthStats({ ...none, jars: [jar('a'), jar('moi')] }, snapshot);
    expect(stats).toEqual([
      { id: 'a', name: 'Tên cũ', color: '#F97316', spent: 240_000, hidden: false },
    ]);
  });

  it('liệt kê tháng qua năm mới', () => {
    expect(monthOptions('2026-12', '2027-02')).toEqual(['2027-02', '2027-01', '2026-12']);
  });
});
