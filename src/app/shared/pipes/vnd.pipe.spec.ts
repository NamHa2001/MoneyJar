import { VndPipe } from './vnd.pipe';

describe('VndPipe', () => {
  const pipe = new VndPipe();

  it('định dạng tiền có dấu chấm và ký hiệu ₫', () => {
    expect(pipe.transform(60000)).toBe('60.000\u00a0₫');
    expect(pipe.transform(0)).toBe('0\u00a0₫');
  });

  it('trả chuỗi rỗng khi chưa có giá trị', () => {
    expect(pipe.transform(null)).toBe('');
    expect(pipe.transform(undefined)).toBe('');
  });
});
