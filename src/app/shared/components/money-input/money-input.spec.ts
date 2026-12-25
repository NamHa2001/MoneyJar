import { TestBed } from '@angular/core/testing';
import { MoneyInput } from './money-input';

describe('MoneyInput', () => {
  function type(text: string) {
    const component = TestBed.createComponent(MoneyInput).componentInstance;
    const field = { value: text };
    component.onInput({ target: field } as unknown as Event);
    return { shown: field.value, amount: component.value() };
  }

  it('bỏ chữ cái và thêm dấu chấm hàng nghìn', () => {
    expect(type('60a000')).toEqual({ shown: '60.000', amount: 60000 });
  });

  it('chỉ giữ tối đa 9 chữ số', () => {
    expect(type('1234567890')).toEqual({ shown: '123.456.789', amount: 123456789 });
  });

  it('để trống thì giá trị là null', () => {
    expect(type('abc')).toEqual({ shown: '', amount: null });
  });
});
