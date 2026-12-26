import { MAX_AMOUNT, MIN_AMOUNT, SOURCE_MAX_LENGTH } from '../core/models/limits';
import { vietnamMonthKey } from '../core/time/month-key';

export interface IncomeDraft {
  source: string;
  amount: number | null;
  // Dạng YYYY-MM-DD theo giờ Việt Nam
  date: string;
  note: string;
}

// Ngày hôm nay dạng YYYY-MM-DD theo giờ Việt Nam
export function vietnamDate(now: Date): string {
  return new Date(now.getTime() + 7 * 60 * 60 * 1000).toISOString().slice(0, 10);
}

// Trả về ô đang sai, null là hợp lệ
export function invalidField(draft: IncomeDraft, now: Date): 'source' | 'amount' | 'date' | null {
  const source = draft.source.trim();
  if (!source || source.length > SOURCE_MAX_LENGTH) return 'source';

  const amount = draft.amount;
  if (amount === null || amount < MIN_AMOUNT || amount > MAX_AMOUNT) return 'amount';

  // Chỉ nhận ngày trong tháng hiện tại, không ở tương lai
  const inMonth = draft.date.slice(0, 7) === vietnamMonthKey(now);
  return inMonth && draft.date <= vietnamDate(now) ? null : 'date';
}
