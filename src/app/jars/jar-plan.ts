// Kế hoạch hũ đang chỉnh trên màn Quản lý hũ (SRS 7.1). Hàm thuần.
import { MESSAGES } from '../core/messages';
import {
  JAR_ICONS,
  JAR_NAME_MAX_LENGTH,
  Jar,
  MAX_ACTIVE_JARS,
  MAX_ALLOCATION_PERCENT,
  MAX_SORT_ORDER,
  MAX_TOTAL_JARS,
  MIN_ALLOCATION_PERCENT,
} from '../core/models';

export interface JarDraft extends Jar {
  id: string;
  isNew: boolean;
}

export interface JarPlan {
  // Hũ còn trong kế hoạch, kể cả hũ ẩn
  drafts: JarDraft[];
  // Hũ chưa có lịch sử, sẽ xóa vĩnh viễn khi lưu
  removedIds: string[];
  // Giá trị đọc được khi mở màn hình
  planVersion: number;
}

// Lỗi nghiệp vụ: message là chuỗi để hiện cho người dùng
export class PlanError extends Error {}

// AC-38: sortOrder tăng dần rồi jarId tăng dần
export function sortJars<T extends { id: string; sortOrder: number }>(jars: readonly T[]): T[] {
  return [...jars].sort((a, b) => a.sortOrder - b.sortOrder || (a.id < b.id ? -1 : 1));
}

export function nextSortOrder(jars: readonly { sortOrder: number }[]): number {
  return Math.min(MAX_SORT_ORDER, Math.max(-1, ...jars.map((j) => j.sortOrder)) + 1);
}

// Thêm hũ mới vào cuối. Hết số (999) thì đánh lại số cả danh sách từ 0 rồi mới thêm.
export function appendJar(drafts: readonly JarDraft[], jar: JarDraft): JarDraft[] {
  if (drafts.every((j) => j.sortOrder < MAX_SORT_ORDER)) {
    return [...drafts, { ...jar, sortOrder: nextSortOrder(drafts) }];
  }
  const renumbered = sortJars(drafts).map((j, sortOrder) => ({ ...j, sortOrder }));
  return [...renumbered, { ...jar, sortOrder: renumbered.length }];
}

export function totalPercent(jars: readonly JarDraft[]): number {
  return jars.filter((j) => j.isActive).reduce((sum, j) => sum + j.allocationPercent, 0);
}

export function isValidJar(
  jar: Pick<Jar, 'name' | 'allocationPercent' | 'color' | 'icon'>,
): boolean {
  const name = jar.name.trim();
  return (
    name.length >= 1 &&
    name.length <= JAR_NAME_MAX_LENGTH &&
    Number.isInteger(jar.allocationPercent) &&
    jar.allocationPercent >= MIN_ALLOCATION_PERCENT &&
    jar.allocationPercent <= MAX_ALLOCATION_PERCENT &&
    /^#[0-9A-Fa-f]{6}$/.test(jar.color) &&
    (JAR_ICONS as readonly string[]).includes(jar.icon)
  );
}

export function canSavePlan({ drafts }: JarPlan): boolean {
  if (drafts.length === 0) return true;
  const active = drafts.filter((j) => j.isActive).length;
  return (
    drafts.length <= MAX_TOTAL_JARS &&
    active >= 1 &&
    active <= MAX_ACTIVE_JARS &&
    totalPercent(drafts) === 100 &&
    drafts.every(isValidJar)
  );
}

// Xóa hũ: chặn khi còn số dư, có lịch sử thì ẩn, chưa có thì xóa hẳn
export function removeJar(plan: JarPlan, id: string): JarPlan {
  const jar = plan.drafts.find((j) => j.id === id);
  if (!jar) return plan;
  if (jar.balance !== 0) throw new PlanError(MESSAGES.moveBalanceFirst);

  const others = plan.drafts.filter((j) => j.id !== id);
  const stillHasJars = others.length > 0 || jar.hasHistory;
  if (stillHasJars && !others.some((j) => j.isActive)) {
    throw new PlanError(MESSAGES.needOneActiveJar);
  }

  if (jar.hasHistory) {
    return {
      ...plan,
      drafts: plan.drafts.map((j) => (j.id === id ? { ...j, isActive: false } : j)),
    };
  }
  return {
    ...plan,
    drafts: others,
    removedIds: jar.isNew ? plan.removedIds : [...plan.removedIds, id],
  };
}
