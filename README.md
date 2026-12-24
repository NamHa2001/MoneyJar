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
| Firebase JS SDK          | 13.5.1                                                              |
| Firebase CLI             | 16.0.1 (cần Java 25 trở lên để chạy Emulator)                       |
| Chart.js                 | 4.6.3                                                               |
| Kiểm thử đơn vị          | Vitest                                                              |

## Cài đặt lần đầu

1. Cài Node.js 24.15.0 trở lên.
2. Cài JDK 25, ví dụ `winget install EclipseAdoptium.Temurin.25.JDK`. Mở terminal mới rồi kiểm tra `java -version` ra 25.
3. Trong thư mục dự án, chạy `npm ci`.

## Chạy dự án

Mở 2 terminal trong thư mục dự án.

Terminal 1, chạy Firebase Emulator (Authentication và Firestore trên máy):

```bash
npm run emulators
```

Terminal 2, chạy ứng dụng:

```bash
npm start
```

Mở `http://localhost:4200/`. Nếu cổng 4200 đang bận, chạy `npx ng serve --port <cổng khác>`.

Xem tài khoản và dữ liệu trên Emulator tại `http://127.0.0.1:4000/`. Dữ liệu Emulator mất khi tắt Emulator.

| Emulator       | Cổng |
| -------------- | ---- |
| Authentication | 9099 |
| Firestore      | 8180 |
| Emulator UI    | 4000 |

`npm start` dùng project demo `demo-moneyjar` và chỉ ghi vào Emulator. `npm run build` dùng project thật `moneyjar-3356c`.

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

Service lấy Auth và Firestore từ `core/firebase/firebase.ts`:

```ts
private auth = inject(FIREBASE_AUTH);
private db = inject(FIRESTORE);
```

## Quy ước làm việc

- Nhánh `main` luôn build được. Mỗi người code trên một nhánh riêng đặt theo tên, chữ thường, không dấu: `cuong`, `duy`, `nam`. Code vào `main` qua Pull Request, khi merge chọn "Create a merge commit".
- Mỗi sáng và trước khi mở Pull Request, cập nhật `main` mới nhất vào nhánh của mình rồi chạy lại ứng dụng.
- Commit message tiếng Việt theo mẫu `<Module>: <việc đã làm>`, ví dụ `Thu nhập: phân bổ khoản thu theo tỷ lệ`.
- Các file dùng chung (`app.routes.ts`, `app.config.ts`, `package.json`, `package-lock.json`, `core/models`, `core/messages.ts`) chỉ Manager sửa. Cần thay đổi thì báo Manager.
- Không commit khóa tài khoản dịch vụ Firebase hoặc mật khẩu. Có commit `package-lock.json`.
