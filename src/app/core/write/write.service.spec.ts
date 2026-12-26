import { TestBed } from '@angular/core/testing';
import { FirestoreError } from 'firebase/firestore';
import { NetworkStatus } from '../network/network-status';
import { RUN_TRANSACTION, WriteService } from './write.service';

function setup(online: boolean, transact: () => Promise<unknown>) {
  const spy = vi.fn(transact);
  TestBed.configureTestingModule({
    providers: [
      { provide: NetworkStatus, useValue: { online: () => online } },
      { provide: RUN_TRANSACTION, useValue: spy },
    ],
  });
  return { service: TestBed.inject(WriteService), spy };
}

const firebaseError = (code: string) =>
  Object.assign(new Error(code), { name: 'FirebaseError', code }) as FirestoreError;

describe('WriteService.runWrite', () => {
  it('AC-10: mất mạng thì không gửi', async () => {
    const { service, spy } = setup(false, async () => 1);
    expect(await service.runWrite(async () => 1)).toEqual({ status: 'offline' });
    expect(spy).not.toHaveBeenCalled();
  });

  it('trả giá trị khi ghi thành công', async () => {
    const { service } = setup(true, async () => 'ok');
    expect(await service.runWrite(async () => 'ok')).toEqual({ status: 'success', value: 'ok' });
  });

  it('lỗi mạng là kết quả chưa rõ và không tự gửi lại', async () => {
    for (const code of ['unavailable', 'deadline-exceeded']) {
      TestBed.resetTestingModule();
      const { service, spy } = setup(true, () => Promise.reject(firebaseError(code)));
      expect(await service.runWrite(async () => 1)).toEqual({ status: 'unknown' });
      expect(spy).toHaveBeenCalledTimes(1);
    }
  });

  it('Rules từ chối là thất bại chắc chắn', async () => {
    const { service } = setup(true, () => Promise.reject(firebaseError('permission-denied')));
    expect(await service.runWrite(async () => 1)).toEqual({
      status: 'failed',
      code: 'permission-denied',
    });
  });

  it('ném tiếp lỗi nghiệp vụ', async () => {
    const { service } = setup(true, () => Promise.reject(new Error('thiếu tiền')));
    await expect(service.runWrite(async () => 1)).rejects.toThrow('thiếu tiền');
  });
});
