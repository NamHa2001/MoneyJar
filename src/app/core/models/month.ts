import { Timestamp } from 'firebase/firestore';

// Số liệu cuối tháng của một hũ
export interface MonthJarSnapshot {
  // Tên hũ tại thời điểm kết sổ
  name: string;
  availableBudget: number;
  closingBalance: number;
}

// Bản chốt tháng: users/{uid}/months/{monthKey}, ID document là monthKey
export interface MonthSnapshot {
  closedAt: Timestamp;
  // Khóa là jarId
  jars: Record<string, MonthJarSnapshot>;
}
