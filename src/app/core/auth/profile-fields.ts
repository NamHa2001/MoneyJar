import { DISPLAY_NAME_MAX_LENGTH, MAX_SEARCH_KEYS, SEARCH_KEY_MAX_LENGTH } from '../models/limits';

// SRS A.4: bỏ dấu, đ thành d, chữ thường, chuẩn hóa khoảng trắng
export function normalizeSearch(text: string): string {
  return text
    .normalize('NFD')
    .replace(/\p{M}/gu, '')
    .toLowerCase()
    .replace(/đ/g, 'd')
    .replace(/\s+/g, ' ')
    .trim();
}

// SRS A.4: mọi tiền tố của họ tên và email, không trùng
export function buildSearchKeys(displayName: string, email: string): string[] {
  const keys = new Set<string>();
  for (const source of [displayName, email]) {
    const text = normalizeSearch(source).slice(0, SEARCH_KEY_MAX_LENGTH);
    for (let end = 1; end <= text.length; end++) {
      keys.add(text.slice(0, end));
    }
  }
  return [...keys].slice(0, MAX_SEARCH_KEYS);
}

// SRS 5.3: tên rỗng thì lấy phần trước @, tối đa 60 ký tự
export function buildDisplayName(name: string | null | undefined, email: string): string {
  const chosen = name?.trim() || email.split('@')[0];
  return chosen.slice(0, DISPLAY_NAME_MAX_LENGTH).trim();
}

// Tháng hiện tại dạng YYYY-MM theo giờ Việt Nam
export function vietnamMonthKey(now: Date): string {
  return new Date(now.getTime() + 7 * 60 * 60 * 1000).toISOString().slice(0, 7);
}
