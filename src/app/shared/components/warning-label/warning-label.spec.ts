import { TestBed } from '@angular/core/testing';
import { WarningLabel, WarningStatus } from './warning-label';

describe('WarningLabel', () => {
  const cases: [WarningStatus, string][] = [
    ['empty', 'Hết tiền'],
    ['critical', 'Sắp hết'],
    ['low', 'Còn ít'],
    ['ok', 'Ổn định'],
  ];

  for (const [status, text] of cases) {
    it(`trạng thái ${status} hiện đúng chữ và màu`, () => {
      const fixture = TestBed.createComponent(WarningLabel);
      fixture.componentRef.setInput('status', status);
      fixture.detectChanges();

      expect(fixture.nativeElement.textContent.trim()).toBe(text);
      expect(fixture.nativeElement.classList).toContain(status);
    });
  }
});
