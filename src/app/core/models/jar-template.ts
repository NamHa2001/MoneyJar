// Một hũ trong bộ mẫu
export interface TemplateJar {
  name: string;
  allocationPercent: number;
  color: string;
  icon: string;
  sortOrder: number;
}

// Bộ hũ mẫu: jarTemplates/{templateId}
export interface JarTemplate {
  name: string;
  // 1–20 hũ, tổng tỷ lệ bằng 100%
  jars: TemplateJar[];
}
