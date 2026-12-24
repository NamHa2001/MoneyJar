import {
  CollectionReference,
  DocumentReference,
  Firestore,
  collection,
  doc,
} from 'firebase/firestore';
import { Expense, Income, Jar, JarTemplate, MonthSnapshot, Transfer, UserProfile } from '../models';

// Đường dẫn Firestore theo SRS mục 6. Service gọi các hàm này, không tự gõ chuỗi đường dẫn.
// Ví dụ: const ref = jarDoc(this.db, uid, jarId);

// users/{uid}
export const usersCol = (db: Firestore) =>
  collection(db, 'users') as CollectionReference<UserProfile>;
export const userDoc = (db: Firestore, uid: string) =>
  doc(db, 'users', uid) as DocumentReference<UserProfile>;

// users/{uid}/jars/{jarId}
export const jarsCol = (db: Firestore, uid: string) =>
  collection(db, 'users', uid, 'jars') as CollectionReference<Jar>;
export const jarDoc = (db: Firestore, uid: string, jarId: string) =>
  doc(db, 'users', uid, 'jars', jarId) as DocumentReference<Jar>;

// users/{uid}/incomes/{incomeId}
export const incomesCol = (db: Firestore, uid: string) =>
  collection(db, 'users', uid, 'incomes') as CollectionReference<Income>;
export const incomeDoc = (db: Firestore, uid: string, incomeId: string) =>
  doc(db, 'users', uid, 'incomes', incomeId) as DocumentReference<Income>;

// users/{uid}/expenses/{expenseId}
export const expensesCol = (db: Firestore, uid: string) =>
  collection(db, 'users', uid, 'expenses') as CollectionReference<Expense>;
export const expenseDoc = (db: Firestore, uid: string, expenseId: string) =>
  doc(db, 'users', uid, 'expenses', expenseId) as DocumentReference<Expense>;

// users/{uid}/transfers/{transferId}
export const transfersCol = (db: Firestore, uid: string) =>
  collection(db, 'users', uid, 'transfers') as CollectionReference<Transfer>;
export const transferDoc = (db: Firestore, uid: string, transferId: string) =>
  doc(db, 'users', uid, 'transfers', transferId) as DocumentReference<Transfer>;

// users/{uid}/months/{monthKey}
export const monthsCol = (db: Firestore, uid: string) =>
  collection(db, 'users', uid, 'months') as CollectionReference<MonthSnapshot>;
export const monthDoc = (db: Firestore, uid: string, monthKey: string) =>
  doc(db, 'users', uid, 'months', monthKey) as DocumentReference<MonthSnapshot>;

// jarTemplates/{templateId}
export const jarTemplatesCol = (db: Firestore) =>
  collection(db, 'jarTemplates') as CollectionReference<JarTemplate>;
export const jarTemplateDoc = (db: Firestore, templateId: string) =>
  doc(db, 'jarTemplates', templateId) as DocumentReference<JarTemplate>;
