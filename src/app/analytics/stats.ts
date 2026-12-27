// Số liệu trang Thống kê của một tháng (SRS 7.6, 7.7). Hàm thuần.
import { Forecast, forecastJar, maxSpendPerDay } from '../core/logic/forecast';
import { Expense, Income, Jar, MonthSnapshot, Transfer } from '../core/models';
import { vietnamDayKey } from '../core/time/date';
import { sortJars } from '../jars/jar-plan';

export interface JarStat {
  id: string;
  name: string;
  color: string;
  icon: string;
  spent: number;
  hidden: boolean;
  // Chỉ có ở tháng hiện tại, với hũ đang hoạt động
  forecast?: Forecast;
  maxPerDay?: number;
}

export interface MonthData {
  jars: (Jar & { id: string })[];
  incomes: Income[];
  expenses: Expense[];
  transfers: Transfer[];
}

function referencedJars({ incomes, expenses, transfers }: MonthData): Set<string> {
  return new Set([
    ...incomes.flatMap((i) => i.allocations.map((a) => a.jarId)),
    ...expenses.map((e) => e.jarId),
    ...transfers.flatMap((t) => [t.fromJarId, t.toJarId]),
  ]);
}

// recent: các khoản chi từ 6 ngày trước đến nay, có thể thuộc tháng trước
export function currentMonthStats(data: MonthData, recent: Expense[], now: Date): JarStat[] {
  const referenced = referencedJars(data);
  return sortJars(data.jars)
    .filter((jar) => jar.isActive || referenced.has(jar.id))
    .map((jar) => {
      const stat: JarStat = {
        id: jar.id,
        name: jar.name,
        color: jar.color,
        icon: jar.icon,
        spent: data.expenses
          .filter((e) => e.jarId === jar.id)
          .reduce((sum, e) => sum + e.amount, 0),
        hidden: !jar.isActive,
      };
      if (!jar.isActive) return stat;
      const history = recent
        .filter((e) => e.jarId === jar.id)
        .map((e) => ({ amount: e.amount, date: e.date.toDate() }));
      return {
        ...stat,
        forecast: forecastJar(jar.balance, history, now),
        maxPerDay: maxSpendPerDay(jar.balance, now),
      };
    });
}

// Tháng đã kết sổ: tên và số liệu lấy từ bản chốt, chi = availableBudget − closingBalance
export function closedMonthStats(data: MonthData, snapshot: MonthSnapshot): JarStat[] {
  const referenced = referencedJars(data);
  const live = new Map(sortJars(data.jars).map((jar) => [jar.id, jar]));
  const ids = [...live.keys()].filter((id) => id in snapshot.jars);
  return ids
    .filter((id) => live.get(id)!.isActive || referenced.has(id))
    .map((id) => ({
      id,
      name: snapshot.jars[id].name,
      color: live.get(id)!.color,
      icon: live.get(id)!.icon,
      spent: snapshot.jars[id].availableBudget - snapshot.jars[id].closingBalance,
      hidden: !live.get(id)!.isActive,
    }));
}

function addMonth(monthKey: string): string {
  const [year, month] = monthKey.split('-').map(Number);
  return new Date(Date.UTC(year, month, 1)).toISOString().slice(0, 7);
}

export interface WeekStat {
  // Ngày đầu của tuần trong tháng đang xem, dạng dd/MM
  label: string;
  amount: number;
}

// SRS 7.6: tuần bắt đầu thứ Hai, chỉ cộng những ngày nằm trong tháng đang xem
export function weeklyTotals(expenses: Expense[], monthKey: string): WeekStat[] {
  const [year, month] = monthKey.split('-').map(Number);
  const days = new Date(Date.UTC(year, month, 0)).getUTCDate();
  // Thứ Hai = 0
  const offset = (new Date(Date.UTC(year, month - 1, 1)).getUTCDay() + 6) % 7;
  const weekOf = (day: number) => Math.floor((day - 1 + offset) / 7);

  const weeks = Array.from({ length: weekOf(days) + 1 }, (_, i) => {
    const first = Math.max(1, i * 7 - offset + 1);
    const label = `${String(first).padStart(2, '0')}/${String(month).padStart(2, '0')}`;
    return { label, amount: 0 };
  });
  for (const expense of expenses) {
    const day = Number(vietnamDayKey(expense.date.toDate()).slice(8));
    weeks[weekOf(day)].amount += expense.amount;
  }
  return weeks;
}

// Các tháng từ lúc tạo hồ sơ đến hiện tại, mới nhất trước
export function monthOptions(first: string, current: string): string[] {
  const months: string[] = [];
  for (let month = first; month <= current; month = addMonth(month)) months.unshift(month);
  return months;
}
