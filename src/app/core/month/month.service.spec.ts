import { TestBed } from '@angular/core/testing';
import { Jar, UserProfile } from '../models';
import { NetworkStatus } from '../network/network-status';
import { vietnamStartOfDay } from '../time/date';
import { RUN_TRANSACTION } from '../write/write.service';
import { MonthService } from './month.service';

// Kho giả: chỉ đủ get, set, update cho transaction
function setup(currentMonthKey: string) {
  const docs = new Map<string, object>([
    ['users/u1', { currentMonthKey, jarIds: ['a', 'b'] } as UserProfile],
    ['users/u1/jars/a', { name: 'Ăn uống', balance: 60_000, availableBudget: 300_000 } as Jar],
    ['users/u1/jars/b', { name: 'Đi lại', balance: 0, availableBudget: 50_000 } as Jar],
  ]);
  const tx = {
    get: async ({ path }: { path: string }) => ({ data: () => docs.get(path) }),
    set: ({ path }: { path: string }, data: object) => docs.set(path, data),
    update: ({ path }: { path: string }, data: object) =>
      docs.set(path, { ...docs.get(path), ...data }),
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
  return { docs, service: TestBed.inject(MonthService) };
}

const march = vietnamStartOfDay('2027-03-01');

describe('MonthService.ensureCurrentMonth', () => {
  it('AC-18: chốt tháng trước, mang số dư sang, giữ nguyên số dư', async () => {
    const { docs, service } = setup('2027-02');
    expect(await service.ensureCurrentMonth('u1', march)).toEqual({
      status: 'success',
      value: true,
    });
    expect(docs.get('users/u1/months/2027-02')).toMatchObject({
      jars: {
        a: { name: 'Ăn uống', availableBudget: 300_000, closingBalance: 60_000 },
        b: { name: 'Đi lại', availableBudget: 50_000, closingBalance: 0 },
      },
    });
    expect(docs.get('users/u1/jars/a')).toMatchObject({ balance: 60_000, availableBudget: 60_000 });
    expect(docs.get('users/u1/jars/b')).toMatchObject({ balance: 0, availableBudget: 0 });
    expect(docs.get('users/u1')).toMatchObject({ currentMonthKey: '2027-03' });
  });

  it('AC-19: chạy lần hai không kết sổ lại', async () => {
    const { docs, service } = setup('2027-02');
    await service.ensureCurrentMonth('u1', march);
    const snapshot = docs.get('users/u1/months/2027-02');
    expect(await service.ensureCurrentMonth('u1', march)).toMatchObject({ value: false });
    expect(docs.get('users/u1/months/2027-02')).toBe(snapshot);
  });

  it('AC-20: vắng nhiều tháng chỉ tạo một bản chốt', async () => {
    const { docs, service } = setup('2026-12');
    await service.ensureCurrentMonth('u1', march);
    const months = [...docs.keys()].filter((key) => key.includes('/months/'));
    expect(months).toEqual(['users/u1/months/2026-12']);
    expect(docs.get('users/u1')).toMatchObject({ currentMonthKey: '2027-03' });
  });

  it('đồng hồ thiết bị chậm thì không lùi tháng', async () => {
    const { docs, service } = setup('2027-04');
    expect(await service.ensureCurrentMonth('u1', march)).toMatchObject({ value: false });
    expect(docs.get('users/u1')).toMatchObject({ currentMonthKey: '2027-04' });
  });
});
