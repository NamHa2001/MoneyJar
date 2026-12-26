import { ExpenseDraft, invalidField } from './expense-draft';

describe('invalidField (chi tiêu)', () => {
  const now = new Date('2026-12-26T05:00:00Z');
  const draft: ExpenseDraft = { jarId: 'a', amount: 1000, date: '2026-12-26', note: '' };
  const check = (change: Partial<ExpenseDraft>) => invalidField({ ...draft, ...change }, now);

  it('nhận khoản chi hợp lệ', () => {
    expect(check({})).toBeNull();
  });

  it('báo thiếu hũ', () => {
    expect(check({ jarId: '' })).toBe('jar');
  });

  it('báo số tiền ngoài giới hạn', () => {
    expect(check({ amount: null })).toBe('amount');
    expect(check({ amount: 0 })).toBe('amount');
    expect(check({ amount: 1_000_000_000 })).toBe('amount');
  });

  it('báo ngày ở tương lai hoặc khác tháng', () => {
    expect(check({ date: '2026-12-27' })).toBe('date');
    expect(check({ date: '2026-11-30' })).toBe('date');
  });
});
