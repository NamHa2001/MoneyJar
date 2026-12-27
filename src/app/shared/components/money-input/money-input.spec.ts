import { TestBed } from '@angular/core/testing';
import { MoneyInput } from './money-input';

describe('MoneyInput', () => {
  function type(text: string) {
    const component = TestBed.createComponent(MoneyInput).componentInstance;
    const shown = component.onInput(text);
    return { shown, amount: component.value() };
  }

  it('bỏ chữ cái và thêm dấu chấm hàng nghìn', () => {
    expect(type('60a000')).toEqual({ shown: '60.000', amount: 60000 });
  });

  it('không cắt số vượt giới hạn để form từ chối', () => {
    expect(type('1000000000')).toEqual({ shown: '1.000.000.000', amount: 1000000000 });
  });

  it('số âm và số lẻ không được đổi thành số khác', () => {
    for (const text of ['-1', '1,5', '1000,5', '1.5']) {
      expect(type(text)).toEqual({ shown: text, amount: null });
    }
  });

  it('gõ dấu chấm rồi gõ tiếp vẫn là số lẻ', () => {
    const component = TestBed.createComponent(MoneyInput).componentInstance;
    for (const text of ['1', '1.', '1.5']) component.onInput(text);
    expect(component.value()).toBeNull();
  });

  it('gõ và xóa bình thường quanh dấu hàng nghìn', () => {
    const component = TestBed.createComponent(MoneyInput).componentInstance;
    component.onInput('1000');
    expect(component.onInput('1.0000')).toBe('10.000');
    expect(component.onInput('10.00')).toBe('1.000');
  });

  it('để trống thì giá trị là null', () => {
    expect(type('abc')).toEqual({ shown: '', amount: null });
  });
});
