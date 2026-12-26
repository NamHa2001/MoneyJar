import { Injectable, inject } from '@angular/core';
import { Timestamp, doc, serverTimestamp } from 'firebase/firestore';
import { FIRESTORE } from '../core/firebase/firebase';
import { incomeDoc, incomesCol, jarDoc } from '../core/firebase/paths';
import { readCycle, writeRollover } from '../core/month/cycle';
import { WriteResult, WriteService } from '../core/write/write.service';
import { allocateIncome } from './allocate-income';
import { IncomeDraft } from './income-draft';

@Injectable({ providedIn: 'root' })
export class IncomeService {
  private readonly db = inject(FIRESTORE);
  private readonly writer = inject(WriteService);

  // Sinh ID trước khi ghi để lần gửi lại dùng cùng ID (SRS A.5)
  newIncomeId(uid: string): string {
    return doc(incomesCol(this.db, uid)).id;
  }

  save(uid: string, incomeId: string, draft: IncomeDraft): Promise<WriteResult<void>> {
    const total = draft.amount ?? 0;
    const note = draft.note.trim();

    return this.writer.runWrite(async (tx) => {
      const cycle = await readCycle(tx, this.db, uid, new Date());
      const ref = incomeDoc(this.db, uid, incomeId);
      // Lần gửi trước đã ghi rồi thì không cộng tiền lần nữa
      if ((await tx.get(ref)).exists()) return;

      const allocations = allocateIncome(total, cycle.jars);
      if (!allocations) throw new Error('Chưa có kế hoạch hũ hợp lệ');

      writeRollover(tx, this.db, uid, cycle);
      tx.set(ref, {
        source: draft.source.trim(),
        totalAmount: total,
        allocations,
        date: Timestamp.fromDate(new Date(`${draft.date}T00:00:00+07:00`)),
        monthKey: draft.date.slice(0, 7),
        ...(note ? { note } : {}),
        createdAt: serverTimestamp(),
      });

      for (const { jarId, amount } of allocations) {
        const jar = cycle.jars.find((item) => item.id === jarId)!.data;
        tx.update(jarDoc(this.db, uid, jarId), {
          balance: jar.balance + amount,
          availableBudget: jar.availableBudget + amount,
          hasHistory: true,
        });
      }
    });
  }
}
