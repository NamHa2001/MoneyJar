import { Injectable, inject } from '@angular/core';
import { FIRESTORE } from '../firebase/firebase';
import { WriteResult, WriteService } from '../write/write.service';
import { readCycle, writeRollover } from './cycle';

@Injectable({ providedIn: 'root' })
export class MonthService {
  private readonly db = inject(FIRESTORE);
  private readonly writer = inject(WriteService);

  // Gọi một lần sau khi đăng nhập, không gọi cho Admin. value = true nếu vừa kết sổ.
  ensureCurrentMonth(uid: string, now = new Date()): Promise<WriteResult<boolean>> {
    return this.writer.runWrite(async (tx) => {
      const cycle = await readCycle(tx, this.db, uid, now);
      writeRollover(tx, this.db, uid, cycle);
      return cycle.closing !== null;
    });
  }
}
