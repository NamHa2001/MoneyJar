import { Allocation, MAX_AMOUNT, MIN_AMOUNT } from '../models';

export interface AllocationJar {
  jarId: string;
  allocationPercent: number;
}

// SRS 7.2: mỗi hũ nhận floor(T × p / 100), VND dư chia cho hũ có phần thập phân
// lớn nhất, hòa thì jarId nhỏ hơn. Kết quả giữ thứ tự hũ truyền vào.
// Chỉ truyền các hũ đang hoạt động.
export function allocateIncome(total: number, jars: readonly AllocationJar[]): Allocation[] {
  if (!Number.isInteger(total) || total < MIN_AMOUNT || total > MAX_AMOUNT) {
    throw new RangeError('Tổng thu phải là số nguyên trong giới hạn');
  }
  if (jars.reduce((sum, jar) => sum + jar.allocationPercent, 0) !== 100) {
    throw new RangeError('Tổng tỷ lệ các hũ phải bằng 100');
  }

  // Tính bằng số nguyên để không sai số: remainder là phần thập phân × 100
  const shares = jars.map(({ jarId, allocationPercent }) => {
    const scaled = total * allocationPercent;
    return { jarId, amount: Math.floor(scaled / 100), remainder: scaled % 100 };
  });

  const left = total - shares.reduce((sum, share) => sum + share.amount, 0);
  [...shares]
    .sort((a, b) => b.remainder - a.remainder || (a.jarId < b.jarId ? -1 : 1))
    .slice(0, left)
    .forEach((share) => share.amount++);

  return shares.map(({ jarId, amount }) => ({ jarId, amount }));
}
