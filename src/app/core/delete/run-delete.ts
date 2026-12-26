// Đổi kết quả xóa giao dịch thành nội dung cho giao diện, dùng chung cho 3 trang
import { MESSAGES } from '../messages';
import { WriteResult } from '../write/write.service';
import { DeleteError, DeleteOutcome, Shortfall } from './delete.service';

export interface DeleteView {
  error: string;
  shortfalls: Shortfall[];
  // Dữ liệu đã hoặc có thể đã đổi, cần tải lại
  reload: boolean;
}

export async function runDelete(
  run: () => Promise<WriteResult<DeleteOutcome>>,
): Promise<DeleteView> {
  const view: DeleteView = { error: '', shortfalls: [], reload: false };
  try {
    const { status } = await run();
    if (status === 'success') return { ...view, reload: true };
    if (status === 'unknown') return { ...view, error: MESSAGES.unknownResult, reload: true };
    return {
      ...view,
      error: status === 'offline' ? MESSAGES.networkRequired : MESSAGES.saveFailed,
    };
  } catch (error) {
    if (error instanceof DeleteError && error.reason === 'shortfall') {
      return { ...view, shortfalls: error.shortfalls };
    }
    return { ...view, error: error instanceof DeleteError ? error.message : MESSAGES.saveFailed };
  }
}
