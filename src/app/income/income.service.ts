import { Injectable, inject } from '@angular/core';
import {
  QueryDocumentSnapshot,
  Timestamp,
  doc,
  documentId,
  getDocsFromServer,
  limit,
  orderBy,
  query,
  serverTimestamp,
  startAfter,
  where,
} from 'firebase/firestore';
import { allocateIncome } from '../core/logic/allocate-income';
import { FIRESTORE } from '../core/firebase/firebase';
import { incomeDoc, incomesCol, jarDoc, jarsCol } from '../core/firebase/paths';
import { Allocation, Income } from '../core/models';
import { PAGE_SIZE } from '../core/models/limits';
import { CycleJar, readCycle, writeRollover } from '../core/month/cycle';
import { vietnamStartOfDay } from '../core/time/date';
import { WriteResult, WriteService } from '../core/write/write.service';
import { IncomeDraft } from './income-draft';

export interface IncomePageResult {
  items: (Income & { id: string })[];
  // Vị trí để tải trang sau, null là đã hết
  cursor: QueryDocumentSnapshot<Income> | null;
}

export interface AllocationRow extends Allocation {
  name: string;
}

function allocationRows(total: number, jars: CycleJar[]): AllocationRow[] {
  const active = jars.filter((jar) => jar.data.isActive);
  const shares = allocateIncome(
    total,
    active.map((jar) => ({ jarId: jar.id, allocationPercent: jar.data.allocationPercent })),
  );
  return shares.map((share, index) => ({ ...share, name: active[index].data.name }));
}

function startOfDay(date: string): Timestamp {
  return Timestamp.fromDate(vietnamStartOfDay(date));
}

@Injectable({ providedIn: 'root' })
export class IncomeService {
  private readonly db = inject(FIRESTORE);
  private readonly writer = inject(WriteService);

  // Sinh ID trước khi ghi để lần gửi lại dùng cùng ID (SRS A.5)
  newIncomeId(uid: string): string {
    return doc(incomesCol(this.db, uid)).id;
  }

  // Một tháng, mới nhất trước, mỗi lần PAGE_SIZE bản ghi. from, to rỗng là không lọc.
  async history(
    uid: string,
    monthKey: string,
    from: string,
    to: string,
    after: QueryDocumentSnapshot<Income> | null,
  ): Promise<IncomePageResult> {
    const snapshot = await getDocsFromServer(
      query(
        incomesCol(this.db, uid),
        where('monthKey', '==', monthKey),
        ...(from ? [where('date', '>=', startOfDay(from))] : []),
        ...(to ? [where('date', '<=', startOfDay(to))] : []),
        orderBy('date', 'desc'),
        orderBy('createdAt', 'desc'),
        orderBy(documentId(), 'desc'),
        ...(after ? [startAfter(after)] : []),
        // Lấy dư một bản để biết còn trang sau hay không
        limit(PAGE_SIZE + 1),
      ),
    );
    return {
      items: snapshot.docs.slice(0, PAGE_SIZE).map((item) => ({ id: item.id, ...item.data() })),
      cursor: snapshot.docs.length > PAGE_SIZE ? snapshot.docs[PAGE_SIZE - 1] : null,
    };
  }

  // Bảng phân bổ để người dùng xác nhận trước khi ghi (SRS 7.2)
  async preview(uid: string, total: number): Promise<AllocationRow[]> {
    const snapshot = await getDocsFromServer(jarsCol(this.db, uid));
    const jars = snapshot.docs
      .map((item) => ({ id: item.id, data: item.data() }))
      .sort((a, b) => a.data.sortOrder - b.data.sortOrder);
    return allocationRows(total, jars);
  }

  save(
    uid: string,
    incomeId: string,
    draft: IncomeDraft,
    confirmed?: Allocation[],
  ): Promise<WriteResult<AllocationRow[] | undefined>> {
    const total = draft.amount ?? 0;
    const note = draft.note.trim();

    return this.writer.runWrite<AllocationRow[] | undefined>(async (tx) => {
      const cycle = await readCycle(tx, this.db, uid, new Date());
      const ref = incomeDoc(this.db, uid, incomeId);
      // Lần gửi trước đã ghi rồi thì không cộng tiền lần nữa
      if ((await tx.get(ref)).exists()) return undefined;

      // Chỉ chia cho hũ đang hoạt động, kế hoạch chưa đủ 100% thì ném lỗi
      const rows = allocationRows(total, cycle.jars);
      // Khác bảng đã xác nhận thì không ghi, trả bảng mới để xác nhận lại
      if (
        confirmed &&
        (confirmed.length !== rows.length ||
          rows.some((r) => !confirmed.some((c) => c.jarId === r.jarId && c.amount === r.amount)))
      ) {
        return rows;
      }
      const allocations = rows.map(({ jarId, amount }) => ({ jarId, amount }));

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
      return undefined;
    });
  }
}
