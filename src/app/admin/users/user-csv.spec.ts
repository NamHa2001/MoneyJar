import { buildCsv, csvCell } from './user-csv';

describe('CSV người dùng', () => {
  it('bọc ngoặc kép và nhân đôi ngoặc kép bên trong', () => {
    expect(csvCell('Nguyễn "Văn" A')).toBe('"Nguyễn ""Văn"" A"');
    expect(csvCell('a,b')).toBe('"a,b"');
  });

  it('thêm dấu nháy trước ô giống công thức', () => {
    for (const value of ['=1+1', '+84', '-5', '@sum', '\tx', '\rx', '  =x', '＝x']) {
      expect(csvCell(value).startsWith(`"'`)).toBe(true);
    }
    expect(csvCell('an@example.com')).toBe('"an@example.com"');
  });

  it('có BOM UTF-8 ở đầu và xuống dòng CRLF', () => {
    const csv = buildCsv(['Họ và tên'], [['An'], ['Bình']]);
    expect(csv).toBe('﻿"Họ và tên"\r\n"An"\r\n"Bình"');
  });
});
