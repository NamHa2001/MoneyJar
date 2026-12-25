// Tháng dạng YYYY-MM theo giờ Việt Nam (UTC+7)
export function vietnamMonthKey(now: Date): string {
  return new Date(now.getTime() + 7 * 60 * 60 * 1000).toISOString().slice(0, 7);
}
