import { MAX_AMOUNT, MIN_AMOUNT } from '../core/models/limits';
import { isValidTransactionDay } from '../core/time/date';

export interface TransferDraft {
  fromJarId: string;
  toJarId: string;
  amount: number | null;
  // Dạng YYYY-MM-DD theo giờ Việt Nam
  date: string;
  note: string;
}

export function isValidTransfer(draft: TransferDraft, now: Date): boolean {
  const { fromJarId, toJarId, amount, date } = draft;
  return (
    !!fromJarId &&
    !!toJarId &&
    fromJarId !== toJarId &&
    amount !== null &&
    amount >= MIN_AMOUNT &&
    amount <= MAX_AMOUNT &&
    !!date &&
    isValidTransactionDay(date, now)
  );
}
