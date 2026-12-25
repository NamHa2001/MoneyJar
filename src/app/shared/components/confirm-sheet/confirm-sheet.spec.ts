import { TestBed } from '@angular/core/testing';
import { ConfirmSheet } from './confirm-sheet';

describe('ConfirmSheet', () => {
  const create = () => TestBed.createComponent(ConfirmSheet).componentInstance;

  function dismiss(role?: string) {
    const component = create();
    component.isOpen.set(true);
    let count = 0;
    component.cancelled.subscribe(() => count++);
    component.onDismiss(new CustomEvent('didDismiss', { detail: { role } }));
    return { count, isOpen: component.isOpen() };
  }

  it('bấm ra ngoài thì đóng và phát sự kiện hủy', () => {
    expect(dismiss('backdrop')).toEqual({ count: 1, isOpen: false });
  });

  it('đóng do trang chủ động thì không phát sự kiện hủy', () => {
    expect(dismiss()).toEqual({ count: 0, isOpen: false });
  });

  it('bấm xác nhận 2 lần chỉ phát 1 lần, mở lại thì bấm được tiếp', () => {
    const component = create();
    let count = 0;
    component.confirmed.subscribe(() => count++);

    component.confirm();
    component.confirm();
    expect(count).toBe(1);

    component.onPresent();
    component.confirm();
    expect(count).toBe(2);
  });
});
