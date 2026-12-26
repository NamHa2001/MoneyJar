export type JarStatus = 'empty' | 'critical' | 'low' | 'ok';

// SRS 7.6: tỷ lệ balance / availableBudget. critical <= 10%, low <= 30%, còn lại ok.
// So bằng số nguyên để đúng tại ranh giới.
export function jarStatus(balance: number, availableBudget: number): JarStatus {
  if (balance <= 0) return 'empty';
  if (balance * 10 <= availableBudget) return 'critical';
  if (balance * 10 <= availableBudget * 3) return 'low';
  return 'ok';
}
