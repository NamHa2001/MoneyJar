import { DISPLAY_NAME_MAX_LENGTH } from '../models/limits';

// Đăng ký bằng email: tên 1–60 ký tự, không tự cắt
export function isValidDisplayName(name: string): boolean {
  const length = name.trim().length;
  return length >= 1 && length <= DISPLAY_NAME_MAX_LENGTH;
}
