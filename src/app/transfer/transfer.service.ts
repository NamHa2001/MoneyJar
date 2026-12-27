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
import { jarDoc, jarsCol, transferDoc, transfersCol } from '../core/firebase/paths';
import { Jar, Transfer } from '../core/models';
import { PAGE_SIZE } from '../core/models/limits';
import { readCycle, writeRollover } from '../core/month/cycle';
import { vietnamStartOfDay } from '../core/time/date';
import { WriteResult, WriteService } from '../core/write/write.service';
import { TransferDraft } from './transfer-draft';

@Injectable({ providedIn: 'root' })
export class TransferService {
  private readonly db = inject(FIRESTORE);
  private readonly writer = inject(WriteService);

  newTransferId(uid: string): string {
    return doc(transfersCol(this.db, uid)).id;
  }

  // Gồm cả hũ ẩn để lịch sử vẫn hiện được tên
  async jars(uid: string): Promise<(Jar & { id: string })[]> {
    const snapshot = await getDocsFromServer(jarsCol(this.db, uid));
    return snapshot.docs
      .map((item) => ({ id: item.id, ...item.data() }))
      .sort((a, b) => a.sortOrder - b.sortOrder);
  }

  async history(uid: string, monthKey: string, after: QueryDocumentSnapshot<Transfer> | null) {
    const snapshot = await getDocsFromServer(
      query(
        transfersCol(this.db, uid),
        where('monthKey', '==', monthKey),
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

  // value là số tiền hũ nguồn còn thiếu, 0 là đã chuyển xong
  save(uid: string, transferId: string, draft: TransferDraft): Promise<WriteResult<number>> {
    const amount = draft.amount ?? 0;
    const note = draft.note.trim();

    return this.writer.runWrite(async (tx) => {
      const cycle = await readCycle(tx, this.db, uid, new Date());
      const ref = transferDoc(this.db, uid, transferId);
      // Lần gửi trước đã ghi rồi thì không chuyển lần nữa
      if ((await tx.get(ref)).exists()) return 0;

      const from = cycle.jars.find((jar) => jar.id === draft.fromJarId);
      const to = cycle.jars.find((jar) => jar.id === draft.toJarId);
      if (!from?.data.isActive || !to?.data.isActive || from.id === to.id) {
        throw new Error('Hũ không hợp lệ');
      }
      if (from.data.balance < amount) return amount - from.data.balance;

      writeRollover(tx, this.db, uid, cycle);
      tx.set(ref, {
        fromJarId: from.id,
        toJarId: to.id,
        amount,
        type: 'manual',
        date: Timestamp.fromDate(vietnamStartOfDay(draft.date)),
        monthKey: draft.date.slice(0, 7),
        ...(note ? { note } : {}),
        createdAt: serverTimestamp(),
      });
      tx.update(jarDoc(this.db, uid, from.id), {
        balance: from.data.balance - amount,
        availableBudget: from.data.availableBudget - amount,
        hasHistory: true,
      });
      tx.update(jarDoc(this.db, uid, to.id), {
        balance: to.data.balance + amount,
        availableBudget: to.data.availableBudget + amount,
        hasHistory: true,
      });
      return 0;
    });
  }
}
