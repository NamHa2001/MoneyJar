import { Injectable, inject } from '@angular/core';
import {
  QueryDocumentSnapshot,
  Timestamp,
  doc,
  getDocsFromServer,
  limit,
  orderBy,
  query,
  serverTimestamp,
  startAfter,
  where,
} from 'firebase/firestore';
import { FIRESTORE } from '../core/firebase/firebase';
import { incomeDoc, incomesCol, jarDoc } from '../core/firebase/paths';
import { Income } from '../core/models';
import { PAGE_SIZE } from '../core/models/limits';
import { readCycle, writeRollover } from '../core/month/cycle';
import { WriteResult, WriteService } from '../core/write/write.service';
import { allocateIncome } from './allocate-income';
import { IncomeDraft } from './income-draft';

export interface IncomePageResult {
  items: (Income & { id: string })[];
  // Vị trí để tải trang sau, null là đã hết
  cursor: QueryDocumentSnapshot<Income> | null;
}

// 00:00 của ngày YYYY-MM-DD theo giờ Việt Nam
function startOfDay(date: string): Timestamp {
  return Timestamp.fromDate(new Date(`${date}T00:00:00+07:00`));
}

@Injectable({ providedIn: 'root' })
export class IncomeService {
  private readonly db = inject(FIRESTORE);
  private readonly writer = inject(WriteService);

  // Sinh ID trước khi ghi để lần gửi lại dùng cùng ID (SRS A.5)
  newIncomeId(uid: string): string {
    return doc(incomesCol(this.db, uid)).id;
  }

  // Mới nhất trước, mỗi lần PAGE_SIZE bản ghi. from, to rỗng là không lọc.
  async history(
    uid: string,
    from: string,
    to: string,
    after: QueryDocumentSnapshot<Income> | null,
  ): Promise<IncomePageResult> {
    const snapshot = await getDocsFromServer(
      query(
        incomesCol(this.db, uid),
        ...(from ? [where('date', '>=', startOfDay(from))] : []),
        ...(to ? [where('date', '<=', startOfDay(to))] : []),
        orderBy('date', 'desc'),
        ...(after ? [startAfter(after)] : []),
        limit(PAGE_SIZE),
      ),
    );
    return {
      items: snapshot.docs.map((item) => ({ id: item.id, ...item.data() })),
      cursor: snapshot.docs.length === PAGE_SIZE ? snapshot.docs[PAGE_SIZE - 1] : null,
    };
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
        date: startOfDay(draft.date),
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