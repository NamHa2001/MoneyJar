import { IncomeDraft, invalidField } from './income-draft';

describe('invalidField', () => {
  const now = new Date('2026-12-26T05:00:00Z');
  const draft: IncomeDraft = { source: 'Gia đình', amount: 1000, date: '2026-12-26', note: '' };

  it('nhận khoản thu hợp lệ', () => {
    expect(invalidField(draft, now)).toBeNull();
  });

  it('bắt nguồn thu trống và số tiền sai', () => {
    expect(invalidField({ ...draft, source: '  ' }, now)).toBe('source');
    expect(invalidField({ ...draft, amount: null }, now)).toBe('amount');
    expect(invalidField({ ...draft, amount: 0 }, now)).toBe('amount');
  });

  it('từ chối ngày tương lai hoặc khác tháng', () => {
    expect(invalidField({ ...draft, date: '2026-12-27' }, now)).toBe('date');
    expect(invalidField({ ...draft, date: '2026-11-30' }, now)).toBe('date');
  });
});
