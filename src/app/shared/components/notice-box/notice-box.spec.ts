import { TestBed } from '@angular/core/testing';
import { NoticeBox } from './notice-box';

describe('NoticeBox', () => {
  it('hiện tiêu đề và nội dung thông báo', () => {
    const fixture = TestBed.createComponent(NoticeBox);
    fixture.componentRef.setInput('heading', 'Còn thiếu 5%');
    fixture.componentRef.setInput('detail', 'Tăng thêm 5%.');
    fixture.detectChanges();

    expect(fixture.nativeElement.textContent).toContain('Còn thiếu 5%');
    expect(fixture.nativeElement.textContent).toContain('Tăng thêm 5%.');
  });
});
