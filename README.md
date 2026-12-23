# MoneyJar

Ứng dụng web/PWA quản lý chi tiêu cá nhân theo phương pháp chia hũ, dành cho sinh viên. Dự án nhóm 2, môn Phát triển dự án Angular.

## Phiên bản

| Thành phần               | Phiên bản                                                           |
| ------------------------ | ------------------------------------------------------------------- |
| Node.js                  | 24.15.0 (Angular 22 yêu cầu `^22.22.3`, `^24.15.0` hoặc `>=26.0.0`) |
| npm                      | 11.12.1                                                             |
| Angular                  | 22.3                                                                |
| Ionic (`@ionic/angular`) | 9.1.1                                                               |
| TypeScript               | 6.0                                                                 |
| Kiểm thử đơn vị          | Vitest                                                              |

## Chạy dự án

```bash
npm ci
npm start
```

Mở `http://localhost:4200/`. Nếu cổng 4200 đang bận, chạy `npx ng serve --port <cổng khác>`.

```bash
npm test          # chạy kiểm thử đơn vị
npm run build     # build bản production vào dist/
```

## Cấu trúc thư mục

```
src/app/
├── auth/login/        Đăng nhập / Đăng ký           /login
├── dashboard/         Trang chủ                     /home
├── jars/              Quản lý hũ                    /jars
├── income/            Thu nhập                      /income
├── expense/           Chi tiêu                      /expense
├── transfer/          Chuyển hũ                     /transfer
├── analytics/         Thống kê                      /stats
└── admin/
    ├── users/         Quản lý người dùng            /admin/users
    └── templates/     Quản lý bộ hũ mẫu             /admin/templates
```

Mỗi trang gồm `<ten>.ts` (class `<Ten>Page`), `<ten>.html` và `<ten>.spec.ts`. Các trang được nạp khi mở tới (`loadComponent` trong `app.routes.ts`).

Phần dùng chung đặt trong `core/` (xác thực, Firebase, model, thông báo) và `shared/` (component dùng chung).

## Quy ước làm việc

- Nhánh `main` luôn build được. Mỗi gói việc làm trên nhánh `wpXX-ten-ngan`, ví dụ `wp05-thu-nhap`, và merge vào `main` qua Pull Request.
- Mỗi sáng và trước khi mở Pull Request, cập nhật `main` mới nhất vào nhánh của mình rồi chạy lại ứng dụng.
- Commit message tiếng Việt theo mẫu `<Module>: <việc đã làm>`, ví dụ `Thu nhập: phân bổ khoản thu theo tỷ lệ`.
- Các file dùng chung (`app.routes.ts`, `app.config.ts`, `package.json`, `package-lock.json`, `core/models`, `core/messages.ts`) chỉ Manager sửa. Cần thay đổi thì báo Manager.
- Không commit khóa tài khoản dịch vụ Firebase hoặc mật khẩu. Có commit `package-lock.json`.
