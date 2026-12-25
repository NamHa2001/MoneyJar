import { TestBed } from '@angular/core/testing';
import { ConfirmSheet } from './confirm-sheet';

describe('ConfirmSheet', () => {
  function dismiss(role?: string) {
    const component = TestBed.createComponent(ConfirmSheet).componentInstance;
    let count = 0;
    component.cancelled.subscribe(() => count++);
    component.onDismiss(new CustomEvent('didDismiss', { detail: { role } }));
    return count;
  }

  it('bấm ra ngoài thì phát sự kiện hủy', () => {
    expect(dismiss('backdrop')).toBe(1);
  });

  it('đóng do trang chủ động thì không phát sự kiện hủy', () => {
    expect(dismiss()).toBe(0);
  });
});
