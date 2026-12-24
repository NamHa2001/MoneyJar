import { Timestamp } from 'firebase/firestore';

// Khoản chi: users/{uid}/expenses/{expenseId}
export interface Expense {
  jarId: string;
  amount: number;
  date: Timestamp;
  monthKey: string;
  note?: string;
  // Chỉ có khi chi có mượn hũ: ID của Transfer borrow liên kết
  borrowTransferId?: string;
  createdAt: Timestamp;
}
