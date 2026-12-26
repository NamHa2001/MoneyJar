import { Injectable, InjectionToken, inject } from '@angular/core';
import { FirestoreError, Transaction, runTransaction } from 'firebase/firestore';
import { FIRESTORE } from '../firebase/firebase';
import { NetworkStatus } from '../network/network-status';

export type WriteResult<T> =
  | { status: 'success'; value: T }
  // Mất mạng trước khi gửi: chưa ghi gì, hiện MESSAGES.networkRequired
  | { status: 'offline' }
  // Có thể đã hoặc chưa ghi: yêu cầu kiểm tra dữ liệu máy chủ, không tự gửi lại
  | { status: 'unknown' }
  // Chắc chắn chưa ghi (Rules từ chối, tranh chấp...): hiện MESSAGES.saveFailed
  | { status: 'failed'; code: string };

// Mã lỗi không cho biết máy chủ đã ghi hay chưa (NFR-05)
const UNKNOWN_CODES = ['unavailable', 'deadline-exceeded', 'cancelled', 'unknown', 'internal'];

export const RUN_TRANSACTION = new InjectionToken<typeof runTransaction>('RUN_TRANSACTION', {
  providedIn: 'root',
  factory: () => runTransaction,
});

// Mọi thao tác ghi Firestore đi qua đây (SRS 5.2, NFR-01, NFR-05)
@Injectable({ providedIn: 'root' })
export class WriteService {
  private readonly db = inject(FIRESTORE);
  private readonly network = inject(NetworkStatus);
  private readonly transact = inject(RUN_TRANSACTION);

  // work có thể được Firestore chạy lại nhiều lần: đọc hết rồi mới ghi,
  // không đổi giao diện bên trong. Lỗi nghiệp vụ do work ném ra được ném tiếp.
  async runWrite<T>(work: (tx: Transaction) => Promise<T>): Promise<WriteResult<T>> {
    if (!this.network.online()) return { status: 'offline' };

    try {
      return { status: 'success', value: await this.transact(this.db, work) };
    } catch (error) {
      if (!isFirestoreError(error)) throw error;
      return UNKNOWN_CODES.includes(error.code)
        ? { status: 'unknown' }
        : { status: 'failed', code: error.code };
    }
  }
}

function isFirestoreError(error: unknown): error is FirestoreError {
  return error instanceof Error && error.name === 'FirebaseError';
}
