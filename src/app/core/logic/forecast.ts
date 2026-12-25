import { addDays, daysLeftInMonth, vietnamDayKey } from '../time/date';

const WINDOW_DAYS = 7;
const MAX_FORECAST_DAYS = 365;

export interface SpentAt {
  amount: number;
  date: Date;
}

export type Forecast =
  // Số dư 0: chỉ hiện "Hết tiền"
  | { kind: 'empty' }
  // 7 ngày gần nhất chưa chi: "Chưa đủ dữ liệu để dự báo"
  | { kind: 'noData' }
  // Trên 365 ngày: "hơn 1 năm"
  | { kind: 'moreThanOneYear' }
  // runOutDay dạng YYYY-MM-DD, là ngày cuối cùng dự kiến còn tiền
  | { kind: 'days'; daysRemaining: number; runOutDay: string };

// SRS 7.6. expenses: các khoản chi còn lưu của MỘT hũ, có thể gồm cả tháng trước.
export function forecastJar(balance: number, expenses: readonly SpentAt[], now: Date): Forecast {
  if (balance <= 0) return { kind: 'empty' };

  const today = vietnamDayKey(now);
  const firstDay = addDays(today, 1 - WINDOW_DAYS);
  const spent = expenses.reduce((sum, { amount, date }) => {
    const day = vietnamDayKey(date);
    return day >= firstDay && day <= today ? sum + amount : sum;
  }, 0);
  if (spent === 0) return { kind: 'noData' };

  // ceil(balance / (spent / 7)), nhân trước để không sai số
  const daysRemaining = Math.ceil((balance * WINDOW_DAYS) / spent);
  if (daysRemaining > MAX_FORECAST_DAYS) return { kind: 'moreThanOneYear' };

  return { kind: 'days', daysRemaining, runOutDay: addDays(today, daysRemaining - 1) };
}

// Mức chi tối đa mỗi ngày từ nay đến cuối tháng
export function maxSpendPerDay(balance: number, now: Date): number {
  return Math.floor(balance / Math.max(1, daysLeftInMonth(now)));
}
