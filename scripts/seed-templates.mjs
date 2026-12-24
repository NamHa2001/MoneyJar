// Tạo bộ mẫu jarTemplates/studentBasic theo SRS mục 4 và A.6.
// Chỉ tạo khi chưa có, đã có thì giữ nguyên.
//
// Chạy vào Emulator (Emulator phải đang chạy):
//   npm run seed
// Chạy lên project thật (chỉ Manager, khi triển khai lần đầu):
//   đặt GOOGLE_APPLICATION_CREDENTIALS là đường dẫn file khóa tài khoản dịch vụ (để ngoài repo)
//   node scripts/seed-templates.mjs --project moneyjar-3356c

import { initializeApp } from 'firebase-admin/app';
import { getFirestore } from 'firebase-admin/firestore';

const EMULATOR_PROJECT = 'demo-moneyjar';
const FIRESTORE_EMULATOR_HOST = '127.0.0.1:8180';

// Cấu hình theo thứ tự bảng SRS mục 4. Mã tiếng Anh chỉ dùng trong script, không lưu vào Firestore.
const STUDENT_BASIC = {
  id: 'studentBasic',
  name: 'Sinh viên cơ bản',
  jars: [
    {
      code: 'food',
      name: 'Ăn uống',
      allocationPercent: 30,
      color: '#F97316',
      icon: 'restaurant-outline',
    },
    {
      code: 'rent',
      name: 'Nhà trọ',
      allocationPercent: 30,
      color: '#2563EB',
      icon: 'home-outline',
    },
    {
      code: 'transport',
      name: 'Đi lại',
      allocationPercent: 10,
      color: '#0D9488',
      icon: 'bus-outline',
    },
    {
      code: 'study',
      name: 'Học tập',
      allocationPercent: 10,
      color: '#7C3AED',
      icon: 'school-outline',
    },
    {
      code: 'entertainment',
      name: 'Giải trí',
      allocationPercent: 10,
      color: '#DB2777',
      icon: 'game-controller-outline',
    },
    {
      code: 'reserve',
      name: 'Dự phòng',
      allocationPercent: 10,
      color: '#64748B',
      icon: 'shield-checkmark-outline',
    },
  ],
};

// Kiểm tra mẫu theo SRS 11.4 trước khi ghi
function validate(template) {
  const errors = [];
  const { jars } = template;
  if (jars.length < 1 || jars.length > 20) errors.push('Bộ mẫu phải có 1–20 hũ');
  const total = jars.reduce((sum, jar) => sum + jar.allocationPercent, 0);
  if (total !== 100) errors.push(`Tổng tỷ lệ là ${total}%, phải bằng 100%`);
  for (const jar of jars) {
    if (jar.name.length < 1 || jar.name.length > 30)
      errors.push(`${jar.code}: tên phải dài 1–30 ký tự`);
    if (
      !Number.isInteger(jar.allocationPercent) ||
      jar.allocationPercent < 1 ||
      jar.allocationPercent > 100
    )
      errors.push(`${jar.code}: tỷ lệ phải là số nguyên 1–100`);
    if (!/^#[0-9A-Fa-f]{6}$/.test(jar.color)) errors.push(`${jar.code}: màu phải dạng #RRGGBB`);
    if (!/^[a-z0-9-]{1,40}$/.test(jar.icon)) errors.push(`${jar.code}: icon sai định dạng`);
  }
  return errors;
}

// Chuyển cấu hình thành document: bỏ mã tiếng Anh, gán sortOrder từ 0
function toDocument(template) {
  return {
    name: template.name,
    jars: template.jars.map(({ name, allocationPercent, color, icon }, index) => ({
      name,
      allocationPercent,
      color,
      icon,
      sortOrder: index,
    })),
  };
}

async function main() {
  const projectArg = process.argv.indexOf('--project');
  const projectId = projectArg > -1 ? process.argv[projectArg + 1] : undefined;

  if (!projectId) {
    // Không ghi --project thì chạy vào Emulator
    process.env.FIRESTORE_EMULATOR_HOST = FIRESTORE_EMULATOR_HOST;
  }

  const errors = validate(STUDENT_BASIC);
  if (errors.length > 0) {
    console.error('Mẫu không hợp lệ:\n- ' + errors.join('\n- '));
    process.exit(1);
  }

  initializeApp({ projectId: projectId ?? EMULATOR_PROJECT });
  const db = getFirestore();
  const target = projectId ?? `${EMULATOR_PROJECT} (Emulator)`;

  try {
    // create() báo lỗi nếu document đã có, nên không ghi đè mẫu hiện có
    await db.collection('jarTemplates').doc(STUDENT_BASIC.id).create(toDocument(STUDENT_BASIC));
    console.log(`Đã tạo jarTemplates/${STUDENT_BASIC.id} trên ${target}`);
  } catch (error) {
    if (error.code === 6) {
      // 6 = ALREADY_EXISTS
      console.log(`jarTemplates/${STUDENT_BASIC.id} đã tồn tại trên ${target}, giữ nguyên`);
    } else {
      console.error(`Không tạo được mẫu: ${error.message}`);
      process.exit(1);
    }
  }
}

main();
