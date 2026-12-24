import { Timestamp } from 'firebase/firestore';

// Vai trò tài khoản (SRS 11.4: role nhận user hoặc admin)
export type Role = 'user' | 'admin';

// Hồ sơ người dùng: users/{uid}
export interface UserProfile {
  displayName: string;
  displayNameLower: string;
  email: string;
  emailLower: string;
  // Tiền tố tìm kiếm đã chuẩn hóa theo SRS A.4
  searchKeys: string[];
  role: Role;
  createdAt: Timestamp;
  updatedAt: Timestamp;
  // Dạng YYYY-MM theo giờ Việt Nam
  registrationMonthKey: string;
  currentMonthKey: string;
  // ID mọi hũ của người dùng, kể cả hũ ẩn
  jarIds: string[];
  planVersion: number;
}
