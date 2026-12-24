import { TestBed } from '@angular/core/testing';
import { FIRESTORE } from './firebase';
import {
  expenseDoc,
  incomeDoc,
  jarDoc,
  jarTemplateDoc,
  monthDoc,
  transferDoc,
  userDoc,
} from './paths';

describe('Firestore paths', () => {
  it('should match SRS section 6', () => {
    const db = TestBed.inject(FIRESTORE);
    expect(userDoc(db, 'u1').path).toBe('users/u1');
    expect(jarDoc(db, 'u1', 'j1').path).toBe('users/u1/jars/j1');
    expect(incomeDoc(db, 'u1', 'i1').path).toBe('users/u1/incomes/i1');
    expect(expenseDoc(db, 'u1', 'e1').path).toBe('users/u1/expenses/e1');
    expect(transferDoc(db, 'u1', 't1').path).toBe('users/u1/transfers/t1');
    expect(monthDoc(db, 'u1', '2026-12').path).toBe('users/u1/months/2026-12');
    expect(jarTemplateDoc(db, 'studentBasic').path).toBe('jarTemplates/studentBasic');
  });
});
