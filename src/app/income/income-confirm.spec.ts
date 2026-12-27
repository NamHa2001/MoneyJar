import { TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { AuthService } from '../core/auth/auth-service';
import { DeleteService } from '../core/delete/delete.service';
import { MESSAGES } from '../core/messages';
import { NetworkStatus } from '../core/network/network-status';
import { ExpensePage } from '../expense/expense';
import { ExpenseService } from '../expense/expense.service';
import { TransferPage } from '../transfer/transfer';
import { TransferService } from '../transfer/transfer.service';
import { IncomePage } from './income';
import { IncomeService } from './income.service';

const rows = [{ jarId: 'food', name: 'Ăn uống', amount: 1000 }];
const changed = [{ jarId: 'food', name: 'Ăn uống', amount: 700 }];

describe('Xác nhận trước khi ghi', () => {
  let online: boolean;
  const income = {
    preview: vi.fn(),
    save: vi.fn(),
    newIncomeId: () => 'i1',
    history: vi.fn(async () => ({ items: [], cursor: null })),
  };
  const expense = { save: vi.fn() };
  const transfer = { save: vi.fn() };

  function create<T>(page: new () => T): T {
    return TestBed.runInInjectionContext(() => new page());
  }

  function incomePage(): IncomePage {
    const page = create(IncomePage);
    page.source.set('Lương');
    page.amount.set(1000);
    return page;
  }

  beforeEach(() => {
    vi.clearAllMocks();
    online = true;
    income.preview.mockResolvedValue(rows);
    TestBed.configureTestingModule({
      providers: [
        { provide: AuthService, useValue: { currentUser: { uid: 'u1' } } },
        { provide: NetworkStatus, useValue: { online: () => online } },
        { provide: DeleteService, useValue: {} },
        { provide: Router, useValue: {} },
        { provide: IncomeService, useValue: income },
        { provide: ExpenseService, useValue: expense },
        { provide: TransferService, useValue: transfer },
      ],
    });
  });

  it('bảng chưa hiện thì bấm lưu chỉ hiện bảng phân bổ, chưa ghi', async () => {
    const page = incomePage();

    await page.save();

    expect(page.table()).toEqual(rows);
    expect(income.save).not.toHaveBeenCalled();
  });

  it('bảng đã hiện thì bấm lưu một lần là ghi với đúng bảng đó', async () => {
    income.save.mockResolvedValue({ status: 'success' });
    const page = incomePage();
    await page.save();
    income.save.mockClear();

    await page.save();

    expect(income.save).toHaveBeenCalledWith('u1', 'i1', expect.anything(), rows);
    expect(page.success()).toBe(MESSAGES.writeSuccess);
  });

  it('bảng trên máy chủ đổi thì hiện bảng mới và yêu cầu xác nhận lại', async () => {
    // Service trả bảng mới nghĩa là chưa ghi gì
    income.save.mockResolvedValue({ status: 'success', value: changed });
    const page = incomePage();

    await page.save();
    await page.save();

    expect(income.save).toHaveBeenCalledWith('u1', 'i1', expect.anything(), rows);
    expect(page.table()).toEqual(changed);
    expect(page.error()).toBe(MESSAGES.allocationChanged);
    expect(page.success()).toBe('');
  });

  it('mất mạng thì báo cần có mạng, không đọc bảng', async () => {
    online = false;
    const page = incomePage();

    await page.save();

    expect(page.error()).toBe(MESSAGES.networkRequired);
    expect(income.preview).not.toHaveBeenCalled();
  });

  it('ngày thuộc tháng cũ thì hỏi ngày mới, chưa gọi service', async () => {
    for (const page of [incomePage(), create(ExpensePage), create(TransferPage)]) {
      page.date.set('2000-01-01');

      await page.save();

      expect(page.newDate()).not.toBe('');
    }
    expect(income.preview).not.toHaveBeenCalled();
    expect(income.save).not.toHaveBeenCalled();
    expect(expense.save).not.toHaveBeenCalled();
    expect(transfer.save).not.toHaveBeenCalled();
  });
});
