import { JarTemplate, TemplateJar } from '../../core/models';
import { MAX_TEMPLATE_JARS } from '../../core/models/limits';
import { isValidJar } from '../../jars/jar-plan';

// SRS 4: mỗi bộ mẫu 1–20 hũ, mỗi hũ hợp lệ như hũ người dùng, tổng tỷ lệ 100%
export function isValidTemplateJars(jars: readonly TemplateJar[]): boolean {
  return (
    jars.length >= 1 &&
    jars.length <= MAX_TEMPLATE_JARS &&
    jars.every((jar) => isValidJar(jar)) &&
    jars.reduce((sum, jar) => sum + jar.allocationPercent, 0) === 100
  );
}

// Chuẩn hóa trước khi lưu: bỏ khoảng trắng thừa, sortOrder theo thứ tự hiện tại
export function toTemplate(name: string, jars: readonly TemplateJar[]): JarTemplate {
  return {
    name: name.trim(),
    jars: jars.map((jar, i) => ({ ...jar, name: jar.name.trim(), sortOrder: i })),
  };
}
