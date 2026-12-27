import { TemplateJar } from '../../core/models';
import { isValidTemplateJars, toTemplate } from './template-plan';

const jar = (allocationPercent: number, name = 'Ăn uống'): TemplateJar => ({
  name,
  allocationPercent,
  color: '#F97316',
  icon: 'restaurant-outline',
  sortOrder: 0,
});

describe('Bộ hũ mẫu', () => {
  it('hợp lệ khi tổng tỷ lệ bằng 100%', () => {
    expect(isValidTemplateJars([jar(60), jar(40)])).toBe(true);
  });

  it('từ chối khi tổng khác 100% hoặc không có hũ', () => {
    expect(isValidTemplateJars([jar(60), jar(30)])).toBe(false);
    expect(isValidTemplateJars([])).toBe(false);
  });

  it('nhận 20 hũ và từ chối 21 hũ dù tổng vẫn 100%', () => {
    expect(isValidTemplateJars(Array.from({ length: 20 }, () => jar(5)))).toBe(true);
    const many = [...Array.from({ length: 20 }, () => jar(5)), jar(1)];
    many[0] = jar(4);
    expect(isValidTemplateJars(many)).toBe(false);
  });

  it('từ chối tên hũ rỗng', () => {
    expect(isValidTemplateJars([jar(100, '  ')])).toBe(false);
  });

  it('khi lưu gán lại sortOrder theo thứ tự và bỏ khoảng trắng', () => {
    const result = toTemplate('  Sinh viên ', [jar(50, ' A '), jar(50, 'B')]);
    expect(result.name).toBe('Sinh viên');
    expect(result.jars.map((j) => [j.name, j.sortOrder])).toEqual([
      ['A', 0],
      ['B', 1],
    ]);
  });
});
