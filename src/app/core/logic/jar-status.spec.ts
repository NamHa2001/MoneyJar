import { jarStatus } from './jar-status';

describe('jarStatus', () => {
  it('AC-11: còn 20% là low', () => {
    expect(jarStatus(60_000, 300_000)).toBe('low');
  });

  it('AC-12: còn 100% là ok', () => {
    expect(jarStatus(200_000, 200_000)).toBe('ok');
  });

  it('AC-13: ngân sách 0 là empty, không chia cho 0', () => {
    expect(jarStatus(0, 0)).toBe('empty');
    expect(jarStatus(0, 500_000)).toBe('empty');
  });

  it('ranh giới 10% và 30%', () => {
    expect(jarStatus(10, 100)).toBe('critical');
    expect(jarStatus(11, 100)).toBe('low');
    expect(jarStatus(30, 100)).toBe('low');
    expect(jarStatus(31, 100)).toBe('ok');
  });
});
