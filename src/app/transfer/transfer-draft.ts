import { MAX_AMOUNT, MIN_AMOUNT } from '../core/models/limits';
import { vietnamDate } from '../income/income-draft';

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
  const today = vietnamDate(now);
  return (
    !!fromJarId &&
    !!toJarId &&
    fromJarId !== toJarId &&
    amount !== null &&
    amount >= MIN_AMOUNT &&
    amount <= MAX_AMOUNT &&
    // Chỉ nhận ngày trong tháng hiện tại, không ở tương lai
    date.slice(0, 7) === today.slice(0, 7) &&
    date <= today
  );
}