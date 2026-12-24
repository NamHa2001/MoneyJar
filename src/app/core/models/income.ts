import { Timestamp } from 'firebase/firestore';

// Phần phân bổ của một hũ trong khoản thu
export interface Allocation {
  jarId: string;
  // VND nguyên, có thể bằng 0
  amount: number;
}

// Khoản thu: users/{uid}/incomes/{incomeId}
export interface Income {
  source: string;
  totalAmount: number;
  // Một phần tử cho mỗi hũ hoạt động, tổng bằng totalAmount
  allocations: Allocation[];
  // 00:00 của ngày giao dịch theo giờ Việt Nam
  date: Timestamp;
  // Dạng YYYY-MM, sinh từ date
  monthKey: string;
  // Chỉ có khi ghi chú khác rỗng
  note?: string;
  createdAt: Timestamp;
}
