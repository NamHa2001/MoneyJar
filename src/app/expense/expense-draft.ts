import { MAX_AMOUNT, MIN_AMOUNT } from '../core/models/limits';
import { isValidTransactionDay } from '../core/time/date';

export interface ExpenseDraft {
  jarId: string;
  amount: number | null;
  // Dạng YYYY-MM-DD theo giờ Việt Nam
  date: string;
  note: string;
}

export function invalidField(draft: ExpenseDraft, now: Date): 'jar' | 'amount' | 'date' | null {
  if (!draft.jarId) return 'jar';

  const amount = draft.amount;
  if (amount === null || amount < MIN_AMOUNT || amount > MAX_AMOUNT) return 'amount';

  return isValidTransactionDay(draft.date, now) ? null : 'date';
}
