// Hũ tiền: users/{uid}/jars/{jarId}
export interface Jar {
  name: string;
  // Số nguyên 1–100
  allocationPercent: number;
  // VND nguyên >= 0
  balance: number;
  availableBudget: number;
  // false là hũ đã ẩn
  isActive: boolean;
  hasHistory: boolean;
  // Dạng #RRGGBB
  color: string;
  icon: string;
  // Số nguyên 0–999
  sortOrder: number;
}
