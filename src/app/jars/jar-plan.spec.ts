import { MESSAGES } from '../core/messages';
import {
  JarDraft,
  JarPlan,
  appendJar,
  canSavePlan,
  nextSortOrder,
  removeJar,
  sortJars,
} from './jar-plan';

const jar = (id: string, patch: Partial<JarDraft> = {}): JarDraft => ({
  id,
  isNew: false,
  name: id,
  allocationPercent: 50,
  color: '#F97316',
  icon: 'home-outline',
  sortOrder: 0,
  balance: 0,
  availableBudget: 0,
  isActive: true,
  hasHistory: false,
  ...patch,
});
const plan = (...drafts: JarDraft[]): JarPlan => ({ drafts, removedIds: [], planVersion: 1 });

describe('kế hoạch hũ', () => {
  it('AC-01, AC-28: tổng tỷ lệ hũ hoạt động phải bằng 100', () => {
    expect(canSavePlan(plan(jar('a'), jar('b')))).toBe(true);
    expect(canSavePlan(plan(jar('a'), jar('b', { allocationPercent: 40 })))).toBe(false);
    expect(canSavePlan(plan(jar('a'), jar('b'), jar('c', { isActive: false })))).toBe(true);
  });

  it('AC-28: từ chối tỷ lệ lẻ và tên trên 30 ký tự', () => {
    const half = { allocationPercent: 50.5 };
    expect(canSavePlan(plan(jar('a', half), jar('b', { allocationPercent: 49.5 })))).toBe(false);
    expect(canSavePlan(plan(jar('a', { name: 'x'.repeat(31) }), jar('b')))).toBe(false);
  });

  it('chặn xóa hũ còn số dư', () => {
    expect(() => removeJar(plan(jar('a', { balance: 1 }), jar('b')), 'a')).toThrow(
      MESSAGES.moveBalanceFirst,
    );
  });

  it('hũ có lịch sử bị ẩn, hũ chưa có thì xóa hẳn', () => {
    const hidden = removeJar(plan(jar('a', { hasHistory: true }), jar('b')), 'a');
    expect(hidden.drafts.find((j) => j.id === 'a')?.isActive).toBe(false);
    const removed = removeJar(plan(jar('a'), jar('b')), 'a');
    expect(removed.drafts.map((j) => j.id)).toEqual(['b']);
    expect(removed.removedIds).toEqual(['a']);
  });

  it('không cho mất hũ hoạt động cuối khi vẫn còn hũ', () => {
    expect(() => removeJar(plan(jar('a', { hasHistory: true })), 'a')).toThrow(
      MESSAGES.needOneActiveJar,
    );
    expect(() => removeJar(plan(jar('a'), jar('b', { isActive: false })), 'a')).toThrow(
      MESSAGES.needOneActiveJar,
    );
    expect(removeJar(plan(jar('a')), 'a').drafts).toEqual([]);
  });

  it('AC-38: sắp theo sortOrder rồi jarId, hũ mới nằm sau cùng', () => {
    const jars = [jar('b', { sortOrder: 1 }), jar('c'), jar('a', { sortOrder: 1 })];
    expect(sortJars(jars).map((j) => j.id)).toEqual(['c', 'a', 'b']);
    expect(nextSortOrder(jars)).toBe(2);
    expect(nextSortOrder([])).toBe(0);
  });

  it('sortOrder chạm 999 thì đánh lại số cả danh sách rồi mới thêm hũ', () => {
    const jars = [jar('b', { sortOrder: 999 }), jar('a', { sortOrder: 5 })];
    const result = appendJar(jars, jar('c', { isNew: true }));
    expect(result.map((j) => [j.id, j.sortOrder])).toEqual([
      ['a', 0],
      ['b', 1],
      ['c', 2],
    ]);
  });

  it('chưa chạm 999 thì giữ nguyên số cũ', () => {
    const result = appendJar([jar('a', { sortOrder: 5 })], jar('b', { isNew: true }));
    expect(result.map((j) => j.sortOrder)).toEqual([5, 6]);
  });
});
