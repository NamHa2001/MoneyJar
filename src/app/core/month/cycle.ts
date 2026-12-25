// Chu kỳ tháng bên trong một transaction (SRS 7.4).
// Thao tác ghi nào đổi số dư, kế hoạch hũ hoặc chọn mẫu thì dùng theo thứ tự:
//   const cycle = await readCycle(tx, db, uid, new Date());
//   ... các lần tx.get khác ...
//   writeRollover(tx, db, uid, cycle);
//   ... ghi giao dịch, tính từ cycle.jars ...
import { Firestore, Transaction, serverTimestamp } from 'firebase/firestore';
import { jarDoc, monthDoc, userDoc } from '../firebase/paths';
import { Jar, MonthJarSnapshot, UserProfile } from '../models';
import { vietnamMonthKey } from '../time/month-key';

export interface CycleJar {
  id: string;
  data: Jar;
}

export interface Cycle {
  profile: UserProfile;
  // Mọi hũ theo jarIds, kể cả hũ ẩn. availableBudget đã là của tháng hiện tại.
  jars: CycleJar[];
  // Chỉ có khi cần kết sổ
  closing: {
    monthKey: string;
    nextMonthKey: string;
    jars: Record<string, MonthJarSnapshot>;
  } | null;
}

export async function readCycle(
  tx: Transaction,
  db: Firestore,
  uid: string,
  now: Date,
): Promise<Cycle> {
  const profile = (await tx.get(userDoc(db, uid))).data();
  if (!profile) throw new Error('Chưa có hồ sơ người dùng');

  const jars = await Promise.all(
    profile.jarIds.map(async (id) => {
      const data = (await tx.get(jarDoc(db, uid, id))).data();
      if (!data) throw new Error(`Thiếu hũ ${id} có trong jarIds`);
      return { id, data };
    }),
  );

  return buildCycle(profile, jars, vietnamMonthKey(now));
}

// Bỏ trống nhiều tháng cũng chỉ chốt tháng đang lưu rồi chuyển thẳng (SRS 7.4.3).
// Đồng hồ thiết bị chậm hơn tháng đang lưu thì không làm gì.
export function buildCycle(profile: UserProfile, jars: CycleJar[], monthKey: string): Cycle {
  if (profile.currentMonthKey >= monthKey) return { profile, jars, closing: null };

  const snapshot = Object.fromEntries(
    jars.map(({ id, data }) => [
      id,
      { name: data.name, availableBudget: data.availableBudget, closingBalance: data.balance },
    ]),
  );

  return {
    profile: { ...profile, currentMonthKey: monthKey },
    jars: jars.map(({ id, data }) => ({ id, data: { ...data, availableBudget: data.balance } })),
    closing: { monthKey: profile.currentMonthKey, nextMonthKey: monthKey, jars: snapshot },
  };
}

export function writeRollover(tx: Transaction, db: Firestore, uid: string, cycle: Cycle): void {
  const { closing, jars } = cycle;
  if (!closing) return;

  tx.set(monthDoc(db, uid, closing.monthKey), {
    closedAt: serverTimestamp(),
    jars: closing.jars,
  });
  for (const { id, data } of jars) {
    tx.update(jarDoc(db, uid, id), { availableBudget: data.availableBudget });
  }
  tx.update(userDoc(db, uid), {
    currentMonthKey: closing.nextMonthKey,
    updatedAt: serverTimestamp(),
  });
}
