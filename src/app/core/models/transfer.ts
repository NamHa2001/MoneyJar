import { Timestamp } from 'firebase/firestore';

// manual: người dùng tự chuyển; borrow: tạo khi chi có mượn hũ
export type TransferType = 'manual' | 'borrow';

// Chuyển hũ: users/{uid}/transfers/{transferId}
export interface Transfer {
  fromJarId: string;
  toJarId: string;
  amount: number;
  type: TransferType;
  date: Timestamp;
  monthKey: string;
  note?: string;
  // Chỉ có ở Transfer borrow: ID của Expense liên kết
  relatedExpenseId?: string;
  createdAt: Timestamp;
}
