import { TestBed } from '@angular/core/testing';
import { MESSAGES } from '../core/messages';
import { Jar, UserProfile } from '../core/models';
import { NetworkStatus } from '../core/network/network-status';
import { vietnamStartOfDay } from '../core/time/date';
import { RUN_TRANSACTION } from '../core/write/write.service';
import { JarPlan } from './jar-plan';
import { JarService } from './jar.service';

const stored: Jar = {
  name: 'Ăn uống',
  allocationPercent: 100,
  balance: 0,
  availableBudget: 0,
  isActive: true,
  hasHistory: false,
  color: '#F97316',
  icon: 'restaurant-outline',
  sortOrder: 0,
};
const now = vietnamStartOfDay('2027-03-10');

function setup(jarPatch: Partial<Jar> = {}) {
  const docs = new Map<string, object>([
    ['users/u1', { currentMonthKey: '2027-03', jarIds: ['a'], planVersion: 3 } as UserProfile],
    ['users/u1/jars/a', { ...stored, ...jarPatch }],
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
  return { docs, service: TestBed.inject(JarService) };
}

const replacePlan = (planVersion = 3): JarPlan => ({
  drafts: [{ ...stored, id: 'n', isNew: true, name: ' Mới ' }],
  removedIds: ['a'],
  planVersion,
});

describe('JarService', () => {
  it('lưu thêm và xóa cùng lúc, tăng planVersion', async () => {
    const { docs, service } = setup();
    await service.savePlan('u1', replacePlan(), now);
    expect(docs.has('users/u1/jars/a')).toBe(false);
    expect(docs.get('users/u1/jars/n')).toMatchObject({ name: 'Mới', balance: 0 });
    expect(docs.get('users/u1')).toMatchObject({ jarIds: ['n'], planVersion: 4 });
  });

  it('AC-28: planVersion khác thì không ghi gì', async () => {
    const { docs, service } = setup();
    await expect(service.savePlan('u1', replacePlan(2), now)).rejects.toThrow(
      MESSAGES.planChangedElsewhere,
    );
    expect(docs.has('users/u1/jars/a')).toBe(true);
    expect(docs.has('users/u1/jars/n')).toBe(false);
  });

  it('hũ vừa có số dư trên máy chủ thì không xóa', async () => {
    const { docs, service } = setup({ balance: 5_000 });
    await expect(service.savePlan('u1', replacePlan(), now)).rejects.toThrow(
      MESSAGES.moveBalanceFirst,
    );
    expect(docs.has('users/u1/jars/a')).toBe(true);
  });

  it('AC-29: không chép mẫu khi đã có hũ', async () => {
    const { service } = setup();
    await expect(service.applyTemplate('u1', { name: 'm', jars: [] }, [], 3, now)).rejects.toThrow(
      MESSAGES.planChangedElsewhere,
    );
  });
});
