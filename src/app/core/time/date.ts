// Ngày theo giờ Việt Nam (Asia/Ho_Chi_Minh, UTC+7, không đổi giờ mùa).
// Khóa ngày dạng YYYY-MM-DD, không phụ thuộc múi giờ của thiết bị.
import { vietnamMonthKey } from './month-key';

const VIETNAM_OFFSET_MS = 7 * 60 * 60 * 1000;
const DAY_MS = 24 * 60 * 60 * 1000;

export function vietnamDayKey(instant: Date): string {
  return new Date(instant.getTime() + VIETNAM_OFFSET_MS).toISOString().slice(0, 10);
}

// 00:00 giờ Việt Nam của ngày, dùng cho trường date của giao dịch
export function vietnamStartOfDay(dayKey: string): Date {
  return new Date(Date.parse(`${dayKey}T00:00:00Z`) - VIETNAM_OFFSET_MS);
}

export function addDays(dayKey: string, days: number): string {
  return new Date(Date.parse(`${dayKey}T00:00:00Z`) + days * DAY_MS).toISOString().slice(0, 10);
}

// Số ngày còn lại của tháng, tính cả hôm nay (SRS 7.6)
export function daysLeftInMonth(now: Date): number {
  const [year, month, day] = vietnamDayKey(now).split('-').map(Number);
  return new Date(Date.UTC(year, month, 0)).getUTCDate() - day + 1;
}

// Ngày giao dịch phải thuộc tháng hiện tại và không ở tương lai (SRS 7.4.4)
export function isValidTransactionDay(dayKey: string, now: Date): boolean {
  return dayKey.startsWith(vietnamMonthKey(now)) && dayKey <= vietnamDayKey(now);
}
