import { searchIncomes } from './income-search';

describe('searchIncomes', () => {
  const items = [{ source: 'Gia đình gửi' }, { source: 'Lương', note: 'Làm thêm' }];

  it('giữ nguyên khi không nhập từ khóa', () => {
    expect(searchIncomes(items, '  ')).toEqual(items);
  });

  it('tìm theo nguồn thu và ghi chú, không phân biệt hoa thường', () => {
    expect(searchIncomes(items, 'GIA ĐÌNH')).toEqual([items[0]]);
    expect(searchIncomes(items, 'làm thêm')).toEqual([items[1]]);
  });
});
