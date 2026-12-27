// Thông báo và nhãn cố định, chép nguyên văn SRS A.8 (mức Phải có).
// Giao diện lấy chữ từ đây, không gõ trực tiếp vào HTML hay service.
// Cần thêm hoặc sửa chuỗi thì báo Nam, sửa cùng lúc với SRS.
export const MESSAGES = {
  // Mạng (SRS 2.2)
  networkRequired: 'Cần kết nối mạng để thực hiện',
  networkRequiredToOpen: 'Cần kết nối mạng để mở ứng dụng trên thiết bị này',

  // Đăng nhập, đăng ký (SRS 5.3)
  registerFailed: 'Không thể đăng ký. Hãy thử đăng nhập hoặc dùng Quên mật khẩu',
  passwordResetSent: 'Nếu email này đã đăng ký, chúng tôi đã gửi hướng dẫn đặt lại mật khẩu',
  rememberMeLabel: 'Ghi nhớ đăng nhập',
  forgotPasswordLabel: 'Quên mật khẩu?',

  // Đăng nhập, đăng ký (SRS 5.3, 11.1)
  loginFailed: 'Email hoặc mật khẩu không đúng',
  useEmailPassword: 'Email này đã có tài khoản. Hãy đăng nhập bằng email và mật khẩu',
  popupBlocked:
    'Trình duyệt đã chặn cửa sổ đăng nhập Google. Hãy cho phép cửa sổ bật lên rồi thử lại',
  googleOpenInBrowser:
    'Không mở được đăng nhập Google trong ứng dụng đã cài. Hãy mở bản web trong Safari hoặc Chrome để đăng nhập',
  authFailed: 'Không thể đăng nhập, vui lòng thử lại',
  profileCreateFailed: 'Không thể tạo hồ sơ, vui lòng thử lại',
  invalidDisplayName: 'Họ và tên phải từ 1 đến 60 ký tự',
  invalidEmail: 'Email không đúng định dạng',
  shortPassword: 'Mật khẩu phải có ít nhất 6 ký tự',
  passwordMismatch: 'Mật khẩu xác nhận không khớp',

  // Quản lý hũ (SRS 7.1, 4, 8.1)
  planChangedElsewhere:
    'Kế hoạch hũ vừa được thay đổi trên thiết bị khác. Hãy tải lại trước khi lưu.',
  moveBalanceFirst: 'Hãy chuyển hết số dư sang hũ khác trước.',
  jarWillBeDeleted: 'Hũ sẽ bị xóa vĩnh viễn',
  jarWillBeHidden: 'Hũ đã có lịch sử nên sẽ được ẩn, bạn có thể bật lại trong mục Hũ đã ẩn',
  needOneActiveJar: 'Cần ít nhất một hũ hoạt động. Hãy tạo hoặc bật lại hũ khác trước.',
  noTemplates: 'Chưa có mẫu, bạn có thể tự tạo hũ',
  jarsUsed: (count: number) => `Đã dùng ${count}/50 hũ`,

  // Ghi thu (SRS 7.2, NFR-04)
  incomeSourceRequired: 'Hãy nhập nguồn thu',
  invalidAmount: 'Số tiền phải từ 1 đến 999.999.999 ₫',

  // Chi tiêu và mượn hũ (SRS 7.3)
  noSingleJarEnough: 'Không có hũ nào đủ tiền một mình',
  otherJarsBalance: (total: string) => `Tổng số dư các hũ khác: ${total}`,
  transferThenSpend: 'Hãy dùng Chuyển hũ rồi ghi chi lại',
  notEnoughInJar: (missing: string) => `Hũ không đủ tiền, còn thiếu ${missing}`,
  borrowJarLabel: 'Mượn hũ',

  // Xóa giao dịch (SRS 7.5)
  jarHidden: (jarName: string) => `Hũ ${jarName} đang ẩn, hãy bật lại hũ trước`,
  deleteIncomeConfirm: 'Số tiền đã chia vào các hũ sẽ được trừ lại',
  jarShortfall: (jarName: string, balance: string, required: string, missing: string) =>
    `Hũ ${jarName}: đang có ${balance}, cần ${required}, còn thiếu ${missing}`,
  deleteExpenseConfirm: 'Số tiền đã chi sẽ được hoàn lại vào hũ',
  deleteBorrowExpenseConfirm: 'Số tiền đã chi được hoàn lại và khoản mượn hũ kèm theo cũng bị xóa',
  deleteTransferConfirm: 'Số tiền sẽ được trả về hũ nguồn',
  transferThenRetry: 'Hãy chuyển tiền từ hũ khác vào rồi thử lại.',

  // Ghi dữ liệu (SRS 7.4.1, A.1)
  writeSuccess: 'Đã lưu thành công',
  newDateHeading: 'Xác nhận ngày mới',
  newDateMessage: (day: string) =>
    `Ngày đã chọn thuộc tháng cũ. Ghi với ngày hôm nay ${day.split('-').reverse().join('/')}?`,
  newDateConfirmLabel: 'Xác nhận',
  newDateCancelLabel: 'Hủy',
  allocationHeading: 'Phân bổ vào các hũ',
  allocationConfirmLabel: 'Xác nhận ghi thu',
  allocationCancelLabel: 'Hủy',
  allocationChanged: 'Bảng phân bổ đã thay đổi, hãy kiểm tra và xác nhận lại',
  saveFailed: 'Không thể lưu, vui lòng thử lại',
  loadFailed: 'Không thể tải dữ liệu, vui lòng thử lại',
  unknownResult: 'Chưa rõ kết quả lưu. Hãy tải lại dữ liệu và kiểm tra trước khi nhập lại',

  // Cảnh báo và dự báo (SRS 7.6)
  notEnoughDataToForecast: 'Chưa đủ dữ liệu để dự báo',
  moreThanOneYear: 'hơn 1 năm',
  warningLabels: {
    empty: 'Hết tiền',
    critical: 'Sắp hết',
    low: 'Còn ít',
    ok: 'Ổn định',
  },

  // Lịch sử và thống kê (SRS 7.7)
  loadMoreToSearch: 'Tải thêm để tìm tiếp',
  hiddenJarLabel: 'đã ẩn',

  // Quản trị (SRS 8, 9)
  adminGoogleRequired: 'Tài khoản quản trị cần đăng nhập bằng Google với email đã xác minh',
  totalUsers: (count: number) => `Tổng số tài khoản: ${count}`,
  grantAdminHeading: 'Cấp quyền Admin',
  revokeAdminHeading: 'Thu hồi quyền Admin',
  grantAdminConfirm: (email: string) => `Cấp quyền Admin cho ${email}?`,
  revokeAdminConfirm: (email: string) => `Thu hồi quyền Admin của ${email}?`,
  deleteTemplateHeading: 'Xóa bộ hũ mẫu',
  deleteTemplateConfirm: 'Bộ hũ mẫu sẽ bị xóa. Các hũ người dùng đã sao chép giữ nguyên',
  templateNameRequired: 'Hãy nhập tên bộ hũ mẫu',
  templateJarsInvalid:
    'Mỗi bộ mẫu có từ 1 đến 20 hũ, tên hũ 1–30 ký tự, tỷ lệ là số nguyên và tổng bằng 100%',
} as const;
