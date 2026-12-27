import { Component, computed, inject, signal } from '@angular/core';
import {
  IonButton,
  IonContent,
  IonIcon,
  IonImg,
  IonInput,
  IonModal,
  IonSpinner,
} from '@ionic/angular';
import { addIcons } from 'ionicons';
import {
  add,
  checkmark,
  closeOutline,
  createOutline,
  gridOutline,
  trashOutline,
} from 'ionicons/icons';
import { registerJarIcons } from '../../core/icons';
import { MESSAGES } from '../../core/messages';
import { JAR_ICONS, TemplateJar } from '../../core/models';
import { JAR_COLORS } from '../../core/models/jar-colors';
import { JAR_NAME_MAX_LENGTH, MAX_TEMPLATE_JARS } from '../../core/models/limits';
import { NetworkStatus } from '../../core/network/network-status';
import { ConfirmSheet } from '../../shared/components/confirm-sheet/confirm-sheet';
import { NoticeBox } from '../../shared/components/notice-box/notice-box';
import { TemplateAdminService, TemplateRow } from './template-admin.service';
import { isValidTemplateJars, toTemplate } from './template-plan';

// Bộ mẫu đang thêm hoặc sửa, id rỗng là mẫu mới
interface Draft {
  id: string;
  name: string;
  jars: TemplateJar[];
}

@Component({
  selector: 'app-templates',
  imports: [
    ConfirmSheet,
    IonButton,
    IonContent,
    IonIcon,
    IonImg,
    IonInput,
    IonModal,
    IonSpinner,
    NoticeBox,
  ],
  templateUrl: './templates.html',
  styleUrl: './templates.scss',
})
export class TemplatesPage {
  private readonly service = inject(TemplateAdminService);
  readonly network = inject(NetworkStatus);

  readonly messages = MESSAGES;
  readonly colors = JAR_COLORS;
  readonly icons = JAR_ICONS;
  readonly nameMaxLength = JAR_NAME_MAX_LENGTH;
  readonly maxJars = MAX_TEMPLATE_JARS;

  readonly templates = signal<TemplateRow[] | null>(null);
  readonly error = signal('');
  readonly busy = signal(false);
  readonly draft = signal<Draft | null>(null);
  // Hũ đang chọn để sửa trong cửa sổ
  readonly selected = signal(0);
  readonly formError = signal('');
  readonly removing = signal<TemplateRow | null>(null);

  readonly draftTotal = computed(() =>
    (this.draft()?.jars ?? []).reduce((sum, jar) => sum + (jar.allocationPercent || 0), 0),
  );

  constructor() {
    addIcons({ add, checkmark, closeOutline, createOutline, gridOutline, trashOutline });
    registerJarIcons();
  }

  // Ionic giữ lại trang cũ nên tải lại mỗi lần vào trang
  async ionViewWillEnter(): Promise<void> {
    await this.load();
  }

  async load(): Promise<void> {
    this.error.set('');
    if (!this.network.online()) {
      this.error.set(MESSAGES.networkRequired);
      return;
    }
    try {
      this.templates.set(await this.service.list());
    } catch {
      this.error.set(MESSAGES.loadFailed);
    }
  }

  total(template: TemplateRow): number {
    return template.jars.reduce((sum, jar) => sum + jar.allocationPercent, 0);
  }

  create(): void {
    this.open({ id: '', name: '', jars: [this.newJar(0)] });
  }

  edit(template: TemplateRow): void {
    this.open({
      id: template.id,
      name: template.name,
      jars: [...template.jars].sort((a, b) => a.sortOrder - b.sortOrder).map((j) => ({ ...j })),
    });
  }

  setName(name: string): void {
    this.draft.update((d) => (d ? { ...d, name } : d));
  }

  changeJar(patch: Partial<TemplateJar>): void {
    const index = this.selected();
    this.draft.update((d) =>
      d ? { ...d, jars: d.jars.map((j, i) => (i === index ? { ...j, ...patch } : j)) } : d,
    );
  }

  addJar(): void {
    const d = this.draft();
    if (!d || d.jars.length >= MAX_TEMPLATE_JARS) return;
    this.draft.set({ ...d, jars: [...d.jars, this.newJar(d.jars.length)] });
    this.selected.set(d.jars.length);
  }

  removeJar(index: number): void {
    const d = this.draft();
    if (!d || d.jars.length <= 1) return;
    this.draft.set({ ...d, jars: d.jars.filter((_, i) => i !== index) });
    this.selected.set(Math.max(0, Math.min(this.selected(), d.jars.length - 2)));
  }

  async save(): Promise<void> {
    const d = this.draft();
    if (!d || this.busy()) return;
    if (!d.name.trim()) {
      this.formError.set(MESSAGES.templateNameRequired);
      return;
    }
    if (!isValidTemplateJars(d.jars)) {
      this.formError.set(MESSAGES.templateJarsInvalid);
      return;
    }
    if (!this.network.online()) {
      this.formError.set(MESSAGES.networkRequired);
      return;
    }
    this.busy.set(true);
    try {
      await this.service.save(d.id, toTemplate(d.name, d.jars));
      this.draft.set(null);
      await this.load();
    } catch {
      this.formError.set(MESSAGES.saveFailed);
    } finally {
      this.busy.set(false);
    }
  }

  async remove(): Promise<void> {
    const template = this.removing();
    if (!template || this.busy()) return;
    if (!this.network.online()) {
      this.error.set(MESSAGES.networkRequired);
      this.removing.set(null);
      return;
    }
    this.busy.set(true);
    try {
      await this.service.remove(template.id);
      await this.load();
    } catch {
      this.error.set(MESSAGES.saveFailed);
    } finally {
      this.busy.set(false);
      this.removing.set(null);
    }
  }

  private open(draft: Draft): void {
    this.formError.set('');
    this.selected.set(0);
    this.draft.set(draft);
  }

  private newJar(index: number): TemplateJar {
    return {
      name: '',
      allocationPercent: 0,
      color: JAR_COLORS[index % JAR_COLORS.length],
      icon: JAR_ICONS[0],
      sortOrder: index,
    };
  }
}
