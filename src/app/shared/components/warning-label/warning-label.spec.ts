import { TestBed } from '@angular/core/testing';
import { WarningLabel } from './warning-label';

describe('WarningLabel', () => {
  it('hiện tiêu đề và nội dung cảnh báo', () => {
    const fixture = TestBed.createComponent(WarningLabel);
    fixture.componentRef.setInput('heading', 'Còn thiếu 5%');
    fixture.componentRef.setInput('detail', 'Tăng thêm 5%.');
    fixture.detectChanges();

    expect(fixture.nativeElement.textContent).toContain('Còn thiếu 5%');
    expect(fixture.nativeElement.textContent).toContain('Tăng thêm 5%.');
  });
});
