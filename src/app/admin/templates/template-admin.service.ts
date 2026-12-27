import { Injectable, inject } from '@angular/core';
import { deleteDoc, doc, getDocs, setDoc } from 'firebase/firestore';
import { FIRESTORE } from '../../core/firebase/firebase';
import { jarTemplateDoc, jarTemplatesCol } from '../../core/firebase/paths';
import { JarTemplate } from '../../core/models';

export interface TemplateRow extends JarTemplate {
  id: string;
}

@Injectable({ providedIn: 'root' })
export class TemplateAdminService {
  private readonly db = inject(FIRESTORE);

  async list(): Promise<TemplateRow[]> {
    const snap = await getDocs(jarTemplatesCol(this.db));
    return snap.docs
      .map((d) => ({ ...d.data(), id: d.id }))
      .sort((a, b) => a.name.localeCompare(b.name, 'vi'));
  }

  // id rỗng là thêm mẫu mới
  async save(id: string, template: JarTemplate): Promise<void> {
    const ref = id ? jarTemplateDoc(this.db, id) : doc(jarTemplatesCol(this.db));
    await setDoc(ref, template);
  }

  // Bản sao người dùng đã chọn nằm trong hũ của họ nên không bị ảnh hưởng
  async remove(id: string): Promise<void> {
    await deleteDoc(jarTemplateDoc(this.db, id));
  }
}
