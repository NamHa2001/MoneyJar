import { CycleJar } from '../core/month/cycle';
import { Allocation } from '../core/models/income';

// SRS 7.2: chia khoản thu cho các hũ đang hoạt động, không mất đồng nào.
// Trả null khi kế hoạch hũ chưa hợp lệ (tổng tỷ lệ khác 100%).
export function allocateIncome(total: number, jars: CycleJar[]): Allocation[] | null {
  const active = jars.filter((jar) => jar.data.isActive);
  const percentSum = active.reduce((sum, jar) => sum + jar.data.allocationPercent, 0);
  if (percentSum !== 100) {
    return null;
  }

  // Tính bằng số nguyên để tránh sai số thập phân
  const shares = active.map((jar) => {
    const product = total * jar.data.allocationPercent;
    const remainder = product % 100;
    return { jarId: jar.id, amount: (product - remainder) / 100, remainder };
  });

  const left = total - shares.reduce((sum, share) => sum + share.amount, 0);
  // Phần dư lớn nhất được trước, hòa thì jarId nhỏ hơn
  [...shares]
    .sort((a, b) => b.remainder - a.remainder || (a.jarId < b.jarId ? -1 : 1))
    .slice(0, left)
    .forEach((share) => share.amount++);

  return shares.map(({ jarId, amount }) => ({ jarId, amount }));
}