import { Injectable, signal } from '@angular/core';

// Trạng thái mạng theo trình duyệt, dùng cho runWrite và để khóa nút ghi (SRS 2.2)
@Injectable({ providedIn: 'root' })
export class NetworkStatus {
  private readonly state = signal(navigator.onLine);
  readonly online = this.state.asReadonly();

  constructor() {
    window.addEventListener('online', () => this.state.set(true));
    window.addEventListener('offline', () => this.state.set(false));
  }
}
