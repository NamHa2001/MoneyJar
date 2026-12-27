// SRS 9: CSV UTF-8 có BOM, bọc ô bằng ngoặc kép, nhân đôi ngoặc kép bên trong,
// ô bắt đầu bằng ký tự kích hoạt công thức (kể cả biến thể Unicode, sau khoảng trắng đầu) thêm ' phía trước
const FORMULA_START = /^[\s 　]*[=+\-@\t\r＝＋－＠﹢﹣﹦−]/;

export function csvCell(value: string): string {
  const safe = FORMULA_START.test(value) ? `'${value}` : value;
  return `"${safe.replace(/"/g, '""')}"`;
}

export function buildCsv(header: string[], rows: string[][]): string {
  const lines = [header, ...rows].map((row) => row.map(csvCell).join(','));
  return '﻿' + lines.join('\r\n');
}
