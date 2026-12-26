import { Injectable, inject } from '@angular/core';
import { Transaction } from 'firebase/firestore';
import { FIRESTORE } from '../firebase/firebase';
import { expenseDoc, incomeDoc, jarDoc, transferDoc } from '../firebase/paths';
import { MESSAGES } from '../messages';
import { Cycle, CycleJar, readCycle, writeRollover } from '../month/cycle';
import { vietnamMonthKey } from '../time/month-key';
import { WriteResult, WriteService } from '../write/write.service';

export interface Shortfall {
  jarName: string;
  balance: number;
  required: number;
  missing: number;
}

// Lý do không xóa được. message rỗng khi giao diện tự dựng thông báo từ shortfalls.
export class DeleteError extends Error {
  constructor(
    message: string,
    readonly reason: 'closedMonth' | 'hiddenJar' | 'shortfall' | 'brokenLink',
    readonly shortfalls: Shortfall[] = [],
  ) {
    super(message);
  }
}

// alreadyDeleted: máy chủ không còn giao dịch, không hoàn tiền lần nữa (SRS A.5)
export type DeleteOutcome = 'deleted' | 'alreadyDeleted';

interface Change {
  jarId: string;
  balance: number;
  availableBudget: number;
}

// SRS 7.5. Giao diện phải hỏi xác nhận trước khi gọi.
@Injectable({ providedIn: 'root' })
export class DeleteService {
  private readonly db = inject(FIRESTORE);
  private readonly writer = inject(WriteService);

  deleteIncome(
    uid: string,
    incomeId: string,
    now = new Date(),
  ): Promise<WriteResult<DeleteOutcome>> {
    return this.writer.runWrite(async (tx) => {
      const ref = incomeDoc(this.db, uid, incomeId);
      const income = (await tx.get(ref)).data();
      if (!income) return 'alreadyDeleted';
      this.checkMonth(income.monthKey, now);

      const cycle = await readCycle(tx, this.db, uid, now);
      const changes = income.allocations.map(({ jarId, amount }) => ({
        jarId,
        balance: -amount,
        availableBudget: -amount,
      }));
      this.apply(tx, uid, cycle, changes);
      tx.delete(ref);
      return 'deleted';
    });
  }

  // Khoản chi có mượn thì xóa luôn Transfer borrow liên kết
  deleteExpense(
    uid: string,
    expenseId: string,
    now = new Date(),
  ): Promise<WriteResult<DeleteOutcome>> {
    return this.writer.runWrite(async (tx) => {
      const ref = expenseDoc(this.db, uid, expenseId);
      const expense = (await tx.get(ref)).data();
      if (!expense) return 'alreadyDeleted';
      this.checkMonth(expense.monthKey, now);

      const changes: Change[] = [
        { jarId: expense.jarId, balance: expense.amount, availableBudget: 0 },
      ];
      const borrowRef = expense.borrowTransferId
        ? transferDoc(this.db, uid, expense.borrowTransferId)
        : null;
      if (borrowRef) {
        const borrow = (await tx.get(borrowRef)).data();
        if (
          !borrow ||
          borrow.type !== 'borrow' ||
          borrow.relatedExpenseId !== expenseId ||
          borrow.monthKey !== expense.monthKey ||
          borrow.toJarId !== expense.jarId
        ) {
          throw new DeleteError(MESSAGES.saveFailed, 'brokenLink');
        }
        const { fromJarId, toJarId, amount } = borrow;
        changes.push(
          { jarId: toJarId, balance: -amount, availableBudget: -amount },
          { jarId: fromJarId, balance: amount, availableBudget: amount },
        );
      }

      const cycle = await readCycle(tx, this.db, uid, now);
      this.apply(tx, uid, cycle, changes);
      tx.delete(ref);
      if (borrowRef) tx.delete(borrowRef);
      return 'deleted';
    });
  }

  // Chỉ xóa Transfer manual; borrow chỉ xóa cùng khoản chi
  deleteTransfer(
    uid: string,
    transferId: string,
    now = new Date(),
  ): Promise<WriteResult<DeleteOutcome>> {
    return this.writer.runWrite(async (tx) => {
      const ref = transferDoc(this.db, uid, transferId);
      const transfer = (await tx.get(ref)).data();
      if (!transfer) return 'alreadyDeleted';
      if (transfer.type !== 'manual') throw new DeleteError(MESSAGES.saveFailed, 'brokenLink');
      this.checkMonth(transfer.monthKey, now);

      const cycle = await readCycle(tx, this.db, uid, now);
      const { fromJarId, toJarId, amount } = transfer;
      this.apply(tx, uid, cycle, [
        { jarId: fromJarId, balance: amount, availableBudget: amount },
        { jarId: toJarId, balance: -amount, availableBudget: -amount },
      ]);
      tx.delete(ref);
      return 'deleted';
    });
  }

  private checkMonth(monthKey: string, now: Date): void {
    if (monthKey !== vietnamMonthKey(now)) {
      throw new DeleteError(MESSAGES.saveFailed, 'closedMonth');
    }
  }

  // Cộng dồn thay đổi theo hũ, kiểm tra hũ ẩn rồi số dư, sau đó mới ghi
  private apply(tx: Transaction, uid: string, cycle: Cycle, changes: Change[]): void {
    const jars = new Map<string, CycleJar>(cycle.jars.map((j) => [j.id, j]));
    const totals = new Map<string, Change>();
    for (const change of changes) {
      const total = totals.get(change.jarId);
      totals.set(change.jarId, {
        jarId: change.jarId,
        balance: (total?.balance ?? 0) + change.balance,
        availableBudget: (total?.availableBudget ?? 0) + change.availableBudget,
      });
    }

    const next = [...totals.values()].map((change) => {
      const jar = jars.get(change.jarId);
      if (!jar) throw new DeleteError(MESSAGES.saveFailed, 'brokenLink');
      if (!jar.data.isActive) {
        throw new DeleteError(MESSAGES.jarHidden(jar.data.name), 'hiddenJar');
      }
      return {
        jar,
        balance: jar.data.balance + change.balance,
        availableBudget: jar.data.availableBudget + change.availableBudget,
      };
    });

    const shortfalls = next
      .filter((n) => n.balance < 0)
      .map(({ jar, balance }) => ({
        jarName: jar.data.name,
        balance: jar.data.balance,
        required: jar.data.balance - balance,
        missing: -balance,
      }));
    if (shortfalls.length) throw new DeleteError('', 'shortfall', shortfalls);

    writeRollover(tx, this.db, uid, cycle);
    for (const { jar, balance, availableBudget } of next) {
      tx.update(jarDoc(this.db, uid, jar.id), { balance, availableBudget });
    }
  }
}
