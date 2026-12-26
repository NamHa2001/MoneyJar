// Nhớ uid đã kiểm tra hồ sơ, mỗi lần đăng nhập chỉ kiểm tra 1 lần
export class ProfileCheck {
  private checkedUid: string | null = null;

  async run(uid: string, check: () => Promise<void>): Promise<void> {
    if (this.checkedUid === uid) {
      return;
    }
    await check();
    // Chỉ nhớ khi kiểm tra thành công
    this.checkedUid = uid;
  }

  reset(): void {
    this.checkedUid = null;
  }
}
