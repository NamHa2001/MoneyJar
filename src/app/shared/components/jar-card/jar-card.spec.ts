import { TestBed } from '@angular/core/testing';
import { Jar } from '../../../core/models/jar';
import { JarCard } from './jar-card';

const jar: Jar = {
  name: 'Ăn uống',
  allocationPercent: 30,
  balance: 60000,
  availableBudget: 0,
  isActive: true,
  hasHistory: false,
  color: '#f59e0b',
  icon: 'restaurant-outline',
  sortOrder: 0,
};

describe('JarCard', () => {
  function create() {
    const fixture = TestBed.createComponent(JarCard);
    fixture.componentRef.setInput('jar', jar);
    fixture.detectChanges();
    return fixture;
  }

  it('hiện đúng tên, số dư và tỷ lệ', () => {
    const text = create().nativeElement.textContent;
    expect(text).toContain('Ăn uống');
    expect(text).toContain('60.000\u00a0₫');
    expect(text).toContain('30%');
  });

  it('bấm nút ba chấm thì phát sự kiện menu', () => {
    const fixture = create();
    let count = 0;
    fixture.componentInstance.menu.subscribe(() => count++);

    fixture.nativeElement.querySelector('ion-button').click();

    expect(count).toBe(1);
  });
});
