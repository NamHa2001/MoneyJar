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
import { FIRESTORE } from '../core/firebase/firebase';
import {
  expenseDoc,
  expensesCol,
  jarDoc,
  jarsCol,
  transferDoc,
  transfersCol,
} from '../core/firebase/paths';
import { Expense, Jar } from '../core/models';
import { PAGE_SIZE } from '../core/models/limits';
import { readCycle, writeRollover } from '../core/month/cycle';
import { vietnamStartOfDay } from '../core/time/date';
import { WriteResult, WriteService } from '../core/write/write.service';
import { ExpenseDraft } from './expense-draft';

export interface ExpenseFilter {
  month: string;
  from: string;
  to: string;
  jarId: string;
}

export interface Borrow {
  fromJarId: string;
  amount: number;
  transferId: string;
}

export type SaveOutcome =
  | { kind: 'saved' }
  // Chưa ghi gì: cần người dùng xác nhận mượn, sources là các hũ đủ cho mượn một mình
  | { kind: 'short'; missing: number; sources: (Jar & { id: string })[] };

const startOfDay = (date: string) => Timestamp.fromDate(vietnamStartOfDay(date));

@Injectable({ providedIn: 'root' })
export class ExpenseService {
  private readonly db = inject(FIRESTORE);
  private readonly writer = inject(WriteService);

  newExpenseId(uid: string): string {
    return doc(expensesCol(this.db, uid)).id;
  }

  newTransferId(uid: string): string {
    return doc(transfersCol(this.db, uid)).id;
  }

  async jars(uid: string): Promise<(Jar & { id: string })[]> {
    const snapshot = await getDocsFromServer(jarsCol(this.db, uid));
    return snapshot.docs
      .map((item) => ({ id: item.id, ...item.data() }))
      .sort((a, b) => a.sortOrder - b.sortOrder);
  }

  async history(uid: string, filter: ExpenseFilter, after: QueryDocumentSnapshot<Expense> | null) {
    const { month, from, to, jarId } = filter;
    const snapshot = await getDocsFromServer(
      query(
        expensesCol(this.db, uid),
        where('monthKey', '==', month),
        ...(jarId ? [where('jarId', '==', jarId)] : []),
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

  save(
    uid: string,
    expenseId: string,
    draft: ExpenseDraft,
    borrow: Borrow | null,
  ): Promise<WriteResult<SaveOutcome>> {
    const amount = draft.amount ?? 0;
    const note = draft.note.trim();

    return this.writer.runWrite<SaveOutcome>(async (tx) => {
      const cycle = await readCycle(tx, this.db, uid, new Date());
      const ref = expenseDoc(this.db, uid, expenseId);
      // Lần gửi trước đã ghi rồi thì không trừ tiền lần nữa
      if ((await tx.get(ref)).exists()) return { kind: 'saved' };

      const jar = cycle.jars.find((item) => item.id === draft.jarId);
      if (!jar?.data.isActive) throw new Error('Hũ không hợp lệ');

      const missing = Math.max(0, amount - jar.data.balance);
      const source = missing ? cycle.jars.find((item) => item.id === borrow?.fromJarId) : undefined;
      // Chưa chọn hũ, hoặc số thiếu và hũ cho mượn đã đổi so với lúc xác nhận: hỏi lại, chưa ghi
      const confirmed =
        !!source?.data.isActive &&
        source.id !== jar.id &&
        source.data.balance >= missing &&
        borrow?.amount === missing;
      if (missing > 0 && !confirmed) {
        const sources = cycle.jars
          .filter((item) => item.id !== jar.id && item.data.isActive)
          .filter((item) => item.data.balance >= missing)
          .map((item) => ({ id: item.id, ...item.data }));
        return { kind: 'short', missing, sources };
      }

      const date = startOfDay(draft.date);
      const monthKey = draft.date.slice(0, 7);

      writeRollover(tx, this.db, uid, cycle);
      tx.set(ref, {
        jarId: jar.id,
        amount,
        date,
        monthKey,
        ...(note ? { note } : {}),
        ...(source && borrow ? { borrowTransferId: borrow.transferId } : {}),
        createdAt: serverTimestamp(),
      });

      if (source && borrow) {
        tx.set(transferDoc(this.db, uid, borrow.transferId), {
          fromJarId: source.id,
          toJarId: jar.id,
          amount: missing,
          type: 'borrow',
          date,
          monthKey,
          relatedExpenseId: expenseId,
          createdAt: serverTimestamp(),
        });
        tx.update(jarDoc(this.db, uid, source.id), {
          balance: source.data.balance - missing,
          availableBudget: source.data.availableBudget - missing,
          hasHistory: true,
        });
      }

      tx.update(jarDoc(this.db, uid, jar.id), {
        balance: jar.data.balance + missing - amount,
        availableBudget: jar.data.availableBudget + missing,
        hasHistory: true,
      });
      return { kind: 'saved' };
    });
  }
}
