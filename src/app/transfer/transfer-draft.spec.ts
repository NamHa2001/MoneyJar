import { TransferDraft, isValidTransfer } from './transfer-draft';

describe('isValidTransfer', () => {
  const now = new Date('2026-12-26T05:00:00Z');
  const draft: TransferDraft = {
    fromJarId: 'a',
    toJarId: 'b',
    amount: 1000,
    date: '2026-12-26',
    note: '',
  };
  const check = (change: Partial<TransferDraft>) => isValidTransfer({ ...draft, ...change }, now);

  it('nhận khoản chuyển hợp lệ', () => {
    expect(check({})).toBe(true);
  });

  it('từ chối thiếu hũ hoặc trùng hũ', () => {
    expect(check({ fromJarId: '' })).toBe(false);
    expect(check({ toJarId: '' })).toBe(false);
    expect(check({ toJarId: 'a' })).toBe(false);
  });

  it('từ chối số tiền ngoài giới hạn', () => {
    expect(check({ amount: null })).toBe(false);
    expect(check({ amount: 0 })).toBe(false);
    expect(check({ amount: 1_000_000_000 })).toBe(false);
  });

  it('từ chối ngày ở tương lai hoặc khác tháng', () => {
    expect(check({ date: '2026-12-27' })).toBe(false);
    expect(check({ date: '2026-11-30' })).toBe(false);
    expect(check({ date: '' })).toBe(false);
  });
});
