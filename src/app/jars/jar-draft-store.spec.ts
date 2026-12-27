import { TestBed } from '@angular/core/testing';
import { JarDraftStore } from './jar-draft-store';
import { JarPlan } from './jar-plan';

describe('JarDraftStore', () => {
  const plan = { drafts: [] } as unknown as JarPlan;

  it('trả lại bản nháp đã giữ đúng một lần', () => {
    const store = TestBed.inject(JarDraftStore);
    store.keep('u1', plan);
    expect(store.take('u1')).toBe(plan);
    expect(store.take('u1')).toBeNull();
  });

  it('không trả bản nháp cho tài khoản khác', () => {
    const store = TestBed.inject(JarDraftStore);
    store.keep('u1', plan);
    expect(store.take('u2')).toBeNull();
    expect(store.take('u1')).toBeNull();
  });
});
