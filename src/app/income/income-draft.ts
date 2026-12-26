import { MAX_AMOUNT, MIN_AMOUNT, SOURCE_MAX_LENGTH } from '../core/models/limits';
import { isValidTransactionDay } from '../core/time/date';

export interface IncomeDraft {
  source: string;
  amount: number | null;
  // Dạng YYYY-MM-DD theo giờ Việt Nam
  date: string;
  note: string;
}

// Trả về ô đang sai, null là hợp lệ
export function invalidField(draft: IncomeDraft, now: Date): 'source' | 'amount' | 'date' | null {
  const source = draft.source.trim();
  if (!source || source.length > SOURCE_MAX_LENGTH) return 'source';

  const amount = draft.amount;
  if (amount === null || amount < MIN_AMOUNT || amount > MAX_AMOUNT) return 'amount';

  return isValidTransactionDay(draft.date, now) ? null : 'date';
}
