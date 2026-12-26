import { TestBed } from '@angular/core/testing';
import { NetworkStatus } from './network-status';

describe('NetworkStatus', () => {
  it('đổi theo sự kiện online, offline của trình duyệt', () => {
    const network = TestBed.inject(NetworkStatus);
    window.dispatchEvent(new Event('offline'));
    expect(network.online()).toBe(false);
    window.dispatchEvent(new Event('online'));
    expect(network.online()).toBe(true);
  });
});
