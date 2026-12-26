import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { initializeApp, deleteApp } from 'firebase/app';
import {
  getFirestore,
  connectFirestoreEmulator,
  terminate,
  doc,
  getDoc,
  setDoc,
  updateDoc,
  deleteDoc,
  serverTimestamp,
  Timestamp,
} from 'firebase/firestore';
import { initializeApp as initAdmin } from 'firebase-admin/app';
import { getFirestore as adminFirestore } from 'firebase-admin/firestore';

const projectId = 'demo-moneyjar';
const clients = [];
const admin = adminFirestore(initAdmin({ projectId }));

function dbFor(uid, provider = 'password') {
  const app = initializeApp({ projectId, apiKey: 'demo' }, `app${clients.length}`);
  const db = getFirestore(app);
  connectFirestoreEmulator(
    db,
    '127.0.0.1',
    8180,
    uid
      ? {
          mockUserToken: {
            sub: uid,
            email: `${uid}@example.com`,
            email_verified: provider === 'google.com',
            firebase: { sign_in_provider: provider },
          },
        }
      : {},
  );
  clients.push({ app, db });
  return db;
}

// Ngày theo giờ Việt Nam, lưu tại 00:00
const vnNow = new Date(Date.now() + 7 * 3600e3);
const monthKey = vnNow.toISOString().slice(0, 7);
const vnDay = (offset = 0) =>
  Timestamp.fromMillis(
    Date.UTC(vnNow.getUTCFullYear(), vnNow.getUTCMonth(), vnNow.getUTCDate() + offset) - 7 * 3600e3,
  );

const expense = (extra = {}) => ({
  jarId: 'food',
  amount: 1000,
  date: vnDay(),
  monthKey,
  createdAt: serverTimestamp(),
  ...extra,
});
const profile = (uid, extra = {}) => ({
  displayName: 'Duy',
  displayNameLower: 'duy',
  email: `${uid}@example.com`,
  emailLower: `${uid}@example.com`,
  searchKeys: ['duy'],
  role: 'user',
  jarIds: [],
  planVersion: 0,
  registrationMonthKey: monthKey,
  currentMonthKey: monthKey,
  createdAt: serverTimestamp(),
  updatedAt: serverTimestamp(),
  ...extra,
});
const denied = (promise) => assert.rejects(promise, { code: 'permission-denied' });

let a, b, boss, bossPassword, anon;

before(async () => {
  await fetch(
    `http://127.0.0.1:8180/emulator/v1/projects/${projectId}/databases/(default)/documents`,
    { method: 'DELETE' },
  );
  await admin.doc('users/boss').set({ role: 'admin' });
  await admin.doc('users/a/expenses/old').set({ amount: 1000, monthKey: '2000-01' });
  a = dbFor('a');
  b = dbFor('b');
  boss = dbFor('boss', 'google.com');
  bossPassword = dbFor('boss');
  anon = dbFor(null);
});

after(async () => {
  for (const { app, db } of clients) {
    await terminate(db);
    await deleteApp(app);
  }
});

test('tạo hồ sơ đúng và chặn tự làm admin', async () => {
  await denied(setDoc(doc(a, 'users/a'), profile('a', { role: 'admin' })));
  await denied(setDoc(doc(a, 'users/a'), profile('a', { email: 'x@example.com' })));
  await setDoc(doc(a, 'users/a'), profile('a'));
  await denied(updateDoc(doc(a, 'users/a'), { role: 'admin' }));
  await denied(updateDoc(doc(a, 'users/a'), { planVersion: 5 }));
  await updateDoc(doc(a, 'users/a'), { planVersion: 1, updatedAt: serverTimestamp() });
});

test('cách ly dữ liệu theo UID', async () => {
  await denied(getDoc(doc(b, 'users/a')));
  await denied(getDoc(doc(b, 'users/a/expenses/old')));
  await denied(setDoc(doc(b, 'users/a/jars/food'), { balance: 1 }));
  await denied(getDoc(doc(anon, 'users/a')));
});

test('giới hạn số tiền', async () => {
  for (const amount of [0, 1.5, 1_000_000_000]) {
    await denied(setDoc(doc(a, 'users/a/expenses/bad'), expense({ amount })));
  }
  await setDoc(doc(a, 'users/a/expenses/max'), expense({ amount: 999_999_999 }));
});

test('kiểm ngày và không cho sửa giao dịch', async () => {
  await denied(setDoc(doc(a, 'users/a/expenses/future'), expense({ date: vnDay(1) })));
  await denied(setDoc(doc(a, 'users/a/expenses/past'), expense({ date: vnDay(-40) })));
  await setDoc(doc(a, 'users/a/expenses/ok'), expense());
  await denied(updateDoc(doc(a, 'users/a/expenses/ok'), { amount: 2000 }));
  await denied(deleteDoc(doc(a, 'users/a/expenses/old')));
  await deleteDoc(doc(a, 'users/a/expenses/ok'));
});

test('quyền admin', async () => {
  await getDoc(doc(boss, 'users/a'));
  await denied(getDoc(doc(bossPassword, 'users/a')));
  await denied(getDoc(doc(boss, 'users/a/expenses/old')));
  await denied(updateDoc(doc(boss, 'users/boss'), { role: 'user', updatedAt: serverTimestamp() }));
  await updateDoc(doc(boss, 'users/a'), { role: 'admin', updatedAt: serverTimestamp() });
});
