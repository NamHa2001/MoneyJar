import { CycleJar } from '../core/month/cycle';
import { allocateIncome } from './allocate-income';

const jar = (id: string, allocationPercent: number, isActive = true) =>
  ({ id, data: { allocationPercent, isActive } }) as CycleJar;

describe('allocateIncome', () => {
  it('đồng lẻ vào hũ có phần thập phân lớn nhất, tổng không đổi', () => {
    expect(allocateIncome(10, [jar('a', 33), jar('b', 33), jar('c', 34)])).toEqual([
      { jarId: 'a', amount: 3 },
      { jarId: 'b', amount: 3 },
      { jarId: 'c', amount: 4 },
    ]);
  });

  it('hòa phần thập phân thì ưu tiên jarId nhỏ hơn', () => {
    expect(allocateIncome(1, [jar('b', 50), jar('a', 50)])).toEqual([
      { jarId: 'b', amount: 0 },
      { jarId: 'a', amount: 1 },
    ]);
  });

  it('không chia cho hũ đã ẩn', () => {
    expect(allocateIncome(100, [jar('a', 100), jar('b', 50, false)])).toEqual([
      { jarId: 'a', amount: 100 },
    ]);
  });

  it('trả null khi tổng tỷ lệ khác 100%', () => {
    expect(allocateIncome(100, [jar('a', 90)])).toBeNull();
    expect(allocateIncome(100, [])).toBeNull();
  });
});