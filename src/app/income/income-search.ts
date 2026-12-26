// Tìm trong các bản ghi đã tải, không phân biệt hoa thường (SRS 7.7)
export function searchIncomes<T extends { source: string; note?: string }>(
  items: readonly T[],
  keyword: string,
): T[] {
  const normalize = (text: string) => text.normalize('NFC').toLocaleLowerCase('vi');
  const key = normalize(keyword.trim());
  if (!key) return [...items];

  return items.filter(
    (item) => normalize(item.source).includes(key) || normalize(item.note ?? '').includes(key),
  );
}
