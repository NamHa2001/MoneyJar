import { Injectable } from '@angular/core';
import { JarPlan } from './jar-plan';

// Giữ kế hoạch hũ chưa lưu khi Ionic gỡ trang Quản lý hũ lúc chuyển trang
@Injectable({ providedIn: 'root' })
export class JarDraftStore {
  private kept: { uid: string; plan: JarPlan } | null = null;

  keep(uid: string, plan: JarPlan): void {
    this.kept = { uid, plan };
  }

  // Lấy ra một lần, chỉ trả về bản nháp của đúng tài khoản
  take(uid: string): JarPlan | null {
    const kept = this.kept;
    this.kept = null;
    return kept?.uid === uid ? kept.plan : null;
  }
}
