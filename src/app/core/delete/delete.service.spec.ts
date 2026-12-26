import { TestBed } from '@angular/core/testing';
import { NetworkStatus } from '../network/network-status';
import { vietnamStartOfDay } from '../time/date';
import { RUN_TRANSACTION } from '../write/write.service';
import { DeleteService } from './delete.service';

const now = vietnamStartOfDay('2027-03-10');
const jar = (balance: number, availableBudget: number, isActive = true) => ({
  name: 'Hũ',
  balance,
  availableBudget,
  isActive,
});

function setup(extra: [string, object][]) {
  const docs = new Map<string, object>([
    ['users/u1', { currentMonthKey: '2027-03', jarIds: ['a', 'b'] }],
    ['users/u1/jars/a', jar(0, 100)],
    ['users/u1/jars/b', jar(500, 500)],
    ...extra,
  ]);
  const tx = {
    get: async ({ path }: { path: string }) => ({ data: () => docs.get(path) }),
    set: ({ path }: { path: string }, data: object) => docs.set(path, data),
    update: ({ path }: { path: string }, data: object) =>
      docs.set(path, { ...docs.get(path), ...data }),
    delete: ({ path }: { path: string }) => docs.delete(path),
  };
  TestBed.configureTestingModule({
    providers: [
      { provide: NetworkStatus, useValue: { online: () => true } },
      {
        provide: RUN_TRANSACTION,
        useValue: (_db: unknown, work: (t: typeof tx) => unknown) => work(tx),
      },
    ],
  });
  return { docs, service: TestBed.inject(DeleteService) };
}

// Hũ a chi 100 khi chỉ có 40 nên mượn 60 của hũ b
const borrowed: [string, object][] = [
  ['users/u1/expenses/e', { jarId: 'a', amount: 100, monthKey: '2027-03', borrowTransferId: 't' }],
  [
    'users/u1/transfers/t',
    {
      type: 'borrow',
      fromJarId: 'b',
      toJarId: 'a',
      amount: 60,
      monthKey: '2027-03',
      relatedExpenseId: 'e',
    },
  ],
];

describe('DeleteService', () => {
  it('xóa khoản chi có mượn thì hoàn cả hai hũ và xóa cả cặp', async () => {
    const { docs, service } = setup(borrowed);
    expect(await service.deleteExpense('u1', 'e', now)).toMatchObject({ value: 'deleted' });
    expect(docs.get('users/u1/jars/a')).toMatchObject({ balance: 40, availableBudget: 40 });
    expect(docs.get('users/u1/jars/b')).toMatchObject({ balance: 560, availableBudget: 560 });
    expect(docs.has('users/u1/expenses/e') || docs.has('users/u1/transfers/t')).toBe(false);
  });

  it('xóa lần hai không hoàn tiền nữa', async () => {
    const { docs, service } = setup(borrowed);
    await service.deleteExpense('u1', 'e', now);
    expect(await service.deleteExpense('u1', 'e', now)).toMatchObject({ value: 'alreadyDeleted' });
    expect(docs.get('users/u1/jars/b')).toMatchObject({ balance: 560 });
  });

  it('không xóa riêng Transfer borrow', async () => {
    const { docs, service } = setup(borrowed);
    await expect(service.deleteTransfer('u1', 't', now)).rejects.toMatchObject({
      reason: 'brokenLink',
    });
    expect(docs.has('users/u1/transfers/t')).toBe(true);
  });

  it('xóa khoản thu thiếu tiền thì từ chối toàn bộ', async () => {
    const { docs, service } = setup([
      [
        'users/u1/incomes/i',
        {
          monthKey: '2027-03',
          allocations: [
            { jarId: 'a', amount: 50 },
            { jarId: 'b', amount: 50 },
          ],
        },
      ],
    ]);
    await expect(service.deleteIncome('u1', 'i', now)).rejects.toMatchObject({
      shortfalls: [{ balance: 0, required: 50, missing: 50 }],
    });
    expect(docs.get('users/u1/jars/b')).toMatchObject({ balance: 500 });
  });

  it('chặn hũ đang ẩn và tháng đã kết sổ', async () => {
    const transfer = { type: 'manual', fromJarId: 'a', toJarId: 'b', amount: 10 };
    const { docs, service } = setup([
      ['users/u1/transfers/m', { ...transfer, monthKey: '2027-03' }],
      ['users/u1/transfers/old', { ...transfer, monthKey: '2027-02' }],
    ]);
    docs.set('users/u1/jars/a', jar(0, 0, false));
    await expect(service.deleteTransfer('u1', 'm', now)).rejects.toMatchObject({
      reason: 'hiddenJar',
    });
    await expect(service.deleteTransfer('u1', 'old', now)).rejects.toMatchObject({
      reason: 'closedMonth',
    });
  });
});
