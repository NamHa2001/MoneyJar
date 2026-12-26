import { TestBed } from '@angular/core/testing';
import { AuthService } from '../core/auth/auth-service';
import { DeleteError, DeleteService } from '../core/delete/delete.service';
import { MESSAGES } from '../core/messages';
import { IncomePage } from './income';
import { IncomeService } from './income.service';

describe('IncomePage: xóa khoản thu', () => {
  let deleteIncome: ReturnType<typeof vi.fn>;
  let history: ReturnType<typeof vi.fn>;
  let page: IncomePage;

  beforeEach(() => {
    deleteIncome = vi.fn().mockResolvedValue({ status: 'success', value: 'deleted' });
    history = vi.fn().mockResolvedValue({ items: [], cursor: null });
    TestBed.configureTestingModule({
      providers: [
        { provide: AuthService, useValue: { currentUser: { uid: 'u1' } } },
        { provide: IncomeService, useValue: { history } },
        { provide: DeleteService, useValue: { deleteIncome } },
      ],
    });
    page = TestBed.createComponent(IncomePage).componentInstance;
    page.removing.set('i1');
  });

  it('xóa xong thì tải lại lịch sử', async () => {
    await page.remove();
    expect(deleteIncome).toHaveBeenCalledWith('u1', 'i1');
    expect(history).toHaveBeenCalled();
    expect(page.removing()).toBeNull();
  });

  it('hũ thiếu tiền thì giữ danh sách các hũ thiếu', async () => {
    const shortfall = { jarName: 'Ăn uống', balance: 1, required: 3, missing: 2 };
    deleteIncome.mockRejectedValue(new DeleteError('', 'shortfall', [shortfall]));
    await page.remove();
    expect(page.shortfalls()).toEqual([shortfall]);
  });

  it('chưa rõ kết quả thì báo và tải lại', async () => {
    deleteIncome.mockResolvedValue({ status: 'unknown' });
    await page.remove();
    expect(page.deleteError()).toBe(MESSAGES.unknownResult);
    expect(history).toHaveBeenCalled();
  });
});
