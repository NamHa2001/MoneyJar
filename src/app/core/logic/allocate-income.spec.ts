import { allocateIncome } from './allocate-income';

const jars = (...percents: number[]) =>
  percents.map((allocationPercent, i) => ({ jarId: `jar${i + 1}`, allocationPercent }));
const amounts = (total: number, ...percents: number[]) =>
  allocateIncome(total, jars(...percents)).map((a) => a.amount);

describe('allocateIncome', () => {
  it('chia đúng tỷ lệ khi không dư', () => {
    expect(amounts(1_000_000, 50, 30, 20)).toEqual([500_000, 300_000, 200_000]);
  });

  it('AC-02: VND dư về hũ có phần thập phân lớn nhất', () => {
    // 100.001 × 33% = 33.000,33; × 34% = 34.000,34
    expect(amounts(100_001, 33, 33, 34)).toEqual([33_000, 33_000, 34_001]);
  });

  it('hòa phần thập phân thì jarId nhỏ hơn được trước, không phụ thuộc thứ tự truyền', () => {
    const result = allocateIncome(1, [
      { jarId: 'b', allocationPercent: 50 },
      { jarId: 'a', allocationPercent: 50 },
    ]);
    expect(result).toEqual([
      { jarId: 'b', amount: 0 },
      { jarId: 'a', amount: 1 },
    ]);
  });

  it('tổng phân bổ luôn bằng tổng thu', () => {
    for (const total of [1, 7, 99, 101, 12_345, 999_999_999]) {
      const sum = amounts(total, 30, 25, 15, 10, 10, 10).reduce((s, n) => s + n, 0);
      expect(sum).toBe(total);
    }
  });

  it('từ chối số tiền hoặc tỷ lệ không hợp lệ', () => {
    for (const total of [0, -1, 1.5, 1_000_000_000, Number.NaN]) {
      expect(() => allocateIncome(total, jars(100))).toThrow(RangeError);
    }
    expect(() => allocateIncome(100, jars(50, 40))).toThrow(RangeError);
    expect(() => allocateIncome(100, [])).toThrow(RangeError);
  });
});
