import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { AuthService } from '../core/auth/auth-service';
import { DeleteService } from '../core/delete/delete.service';
import { ExpensePage } from './expense';
import { ExpenseService } from './expense.service';

describe('ExpensePage: xóa giao dịch', () => {
  it('gọi đúng hàm xóa rồi tải lại', async () => {
    const deleteExpense = vi.fn().mockResolvedValue({ status: 'success', value: 'deleted' });
    const history = vi.fn().mockResolvedValue({ items: [], cursor: null });
    TestBed.configureTestingModule({
      providers: [
        provideRouter([]),
        { provide: AuthService, useValue: { currentUser: { uid: 'u1' } } },
        { provide: ExpenseService, useValue: { history, jars: vi.fn().mockResolvedValue([]) } },
        { provide: DeleteService, useValue: { deleteExpense } },
      ],
    });
    const page = TestBed.createComponent(ExpensePage).componentInstance;
    page.removing.set({ id: 'x1' } as never);

    await page.remove();

    expect(deleteExpense).toHaveBeenCalledWith('u1', 'x1');
    expect(history).toHaveBeenCalled();
    expect(page.removing()).toBeNull();
  });
});
