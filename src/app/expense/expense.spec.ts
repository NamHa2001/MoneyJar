import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { AuthService } from '../core/auth/auth-service';
import { ExpensePage } from './expense';
import { ExpenseService } from './expense.service';

describe('ExpensePage', () => {
  it('should create', () => {
    TestBed.configureTestingModule({
      providers: [
        provideRouter([]),
        { provide: AuthService, useValue: {} },
        { provide: ExpenseService, useValue: {} },
      ],
    });
    const fixture = TestBed.createComponent(ExpensePage);
    expect(fixture.componentInstance).toBeTruthy();
  });
});
