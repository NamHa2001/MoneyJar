import { Component, computed, inject, signal } from '@angular/core';
import { JAR_COLORS } from '../core/models/jar-colors';
import { Router } from '@angular/router';
import { IonButton, IonContent, IonIcon, IonInput, IonModal, IonSpinner } from '@ionic/angular';
import { FIREBASE_AUTH } from '../core/firebase/firebase';
import { registerJarIcons } from '../core/icons';
import { MESSAGES } from '../core/messages';
import { JAR_ICONS, JAR_NAME_MAX_LENGTH, JarTemplate, MAX_TOTAL_JARS } from '../core/models';
import { NetworkStatus } from '../core/network/network-status';
import { WriteResult } from '../core/write/write.service';
import { ConfirmSheet } from '../shared/components/confirm-sheet/confirm-sheet';
import { JarCard } from '../shared/components/jar-card/jar-card';
import { NoticeBox } from '../shared/components/notice-box/notice-box';
import {
  JarDraft,
  JarPlan,
  PlanError,
  appendJar,
  canSavePlan,
  isValidJar,
  nextSortOrder,
  removeJar,
  totalPercent,
} from './jar-plan';
import { JarService } from './jar.service';

@Component({
  selector: 'app-jars',
  imports: [
    ConfirmSheet,
    IonButton,
    IonContent,
    IonIcon,
    IonInput,
    IonModal,
    IonSpinner,
    JarCard,
    NoticeBox,
  ],
  templateUrl: './jars.html',
  styles: `
    .jar-modal {
      --border-radius: var(--mj-r-panel);
    }

    .jar-edit {
      --background: #fff;
      --color: var(--mj-text);
      --padding-top: 24px;
      --padding-bottom: 24px;
      --padding-start: 20px;
      --padding-end: 20px;
    }

    .jar-edit ion-input {
      --border-radius: var(--mj-r-control);
      --border-color: var(--mj-line);
      --highlight-color-focused: var(--mj-accent);
      margin-bottom: 12px;
    }

    .jar-edit ion-button {
      --border-radius: var(--mj-r-control);
      --box-shadow: none;
      height: 44px;
      margin: 0 0 8px;
      font-size: 15px;
      font-weight: 500;
      letter-spacing: 0;
      text-transform: none;
    }

    // Nút phụ trong cửa sổ: viền mảnh như các trang
    .jar-edit ion-button[fill='outline']::part(native) {
      border-color: rgba(23, 23, 23, 0.14);
    }

    .choices {
      display: flex;
      flex-wrap: wrap;
      gap: 8px;
      margin: 4px 0 16px;
    }

    .choice {
      display: grid;
      place-items: center;
      width: 40px;
      height: 40px;
      border: 2px solid transparent;
      border-radius: 50%;
      background: var(--mj-raised);
      color: var(--mj-text-2);
      font-size: 18px;
    }

    .choice.selected {
      border-color: var(--mj-text);
      box-shadow: 0 0 0 2px #fff inset;
    }
  `,
})
export class JarsPage {
  private readonly auth = inject(FIREBASE_AUTH);
  private readonly service = inject(JarService);
  readonly network = inject(NetworkStatus);
  readonly router = inject(Router);

  readonly messages = MESSAGES;
  readonly colors = JAR_COLORS;
  readonly icons = JAR_ICONS;
  readonly nameMaxLength = JAR_NAME_MAX_LENGTH;
  readonly maxTotal = MAX_TOTAL_JARS;

  readonly plan = signal<JarPlan | null>(null);
  readonly templates = signal<JarTemplate[]>([]);
  readonly editing = signal<JarDraft | null>(null);
  readonly confirmingRemove = signal(false);
  readonly notice = signal('');
  readonly busy = signal(false);
  readonly dirty = signal(false);

  readonly activeJars = computed(() => this.plan()?.drafts.filter((j) => j.isActive) ?? []);
  readonly hiddenJars = computed(() => this.plan()?.drafts.filter((j) => !j.isActive) ?? []);
  readonly total = computed(() => totalPercent(this.plan()?.drafts ?? []));
  readonly canSave = computed(() => {
    const plan = this.plan();
    return !!plan && this.dirty() && !this.busy() && canSavePlan(plan);
  });
  readonly editingValid = computed(() => {
    const jar = this.editing();
    return !!jar && isValidJar(jar);
  });

  private uid = '';

  constructor() {
    registerJarIcons();
  }

  // Ionic giữ lại trang cũ nên tải lại mỗi lần vào trang, không dùng ngOnInit
  async ionViewWillEnter(): Promise<void> {
    await this.auth.authStateReady();
    const uid = this.auth.currentUser?.uid ?? '';
    // Đang sửa dở thì giữ bản nháp, lúc lưu vẫn kiểm tra planVersion
    if (!uid || (uid === this.uid && this.dirty())) return;
    this.uid = uid;
    this.notice.set('');
    await this.reload();
  }

  async reload(): Promise<void> {
    if (!this.network.online()) {
      this.notice.set(MESSAGES.networkRequired);
      return;
    }
    try {
      const plan = await this.service.loadPlan(this.uid);
      this.plan.set(plan);
      this.dirty.set(false);
      if (plan.drafts.length === 0) this.templates.set(await this.service.loadTemplates());
    } catch {
      this.notice.set(MESSAGES.loadFailed);
    }
  }

  add(): void {
    const plan = this.plan();
    if (!plan || plan.drafts.length >= MAX_TOTAL_JARS) return;
    this.editing.set({
      id: this.service.newJarId(this.uid),
      isNew: true,
      name: '',
      allocationPercent: 0,
      color: JAR_COLORS[0],
      icon: 'wallet-outline',
      sortOrder: nextSortOrder(plan.drafts),
      balance: 0,
      availableBudget: 0,
      isActive: true,
      hasHistory: false,
    });
  }

  edit(jar: JarDraft): void {
    this.notice.set('');
    this.editing.set({ ...jar });
  }

  change(patch: Partial<JarDraft>): void {
    this.editing.update((jar) => jar && { ...jar, ...patch });
  }

  // Áp dụng vào bản nháp, chưa ghi lên máy chủ
  apply(): void {
    const jar = this.editing();
    if (!jar || !isValidJar(jar)) return;
    this.plan.update((plan) => {
      if (!plan) return plan;
      const exists = plan.drafts.some((j) => j.id === jar.id);
      const drafts = exists
        ? plan.drafts.map((j) => (j.id === jar.id ? jar : j))
        : appendJar(plan.drafts, jar);
      return { ...plan, drafts };
    });
    this.dirty.set(true);
    this.editing.set(null);
  }

  restore(jar: JarDraft): void {
    this.plan.update(
      (plan) =>
        plan && {
          ...plan,
          drafts: plan.drafts.map((j) => (j.id === jar.id ? { ...j, isActive: true } : j)),
        },
    );
    this.dirty.set(true);
  }

  askRemove(): void {
    const plan = this.plan();
    const jar = this.editing();
    if (!plan || !jar) return;
    try {
      removeJar(plan, jar.id);
      this.confirmingRemove.set(true);
    } catch (error) {
      this.editing.set(null);
      this.showError(error);
    }
  }

  remove(): void {
    const jar = this.editing();
    this.confirmingRemove.set(false);
    if (!jar) return;
    this.plan.update((plan) => plan && removeJar(plan, jar.id));
    this.dirty.set(true);
    this.editing.set(null);
  }

  async save(): Promise<void> {
    const plan = this.plan();
    if (!plan || !this.canSave()) return;
    await this.write(() => this.service.savePlan(this.uid, plan));
  }

  async useTemplate(template: JarTemplate): Promise<void> {
    const plan = this.plan();
    if (!plan || this.busy()) return;
    const ids = template.jars.map(() => this.service.newJarId(this.uid));
    await this.write(() => this.service.applyTemplate(this.uid, template, ids, plan.planVersion));
  }

  private async write(run: () => Promise<WriteResult<void>>): Promise<void> {
    this.busy.set(true);
    this.notice.set('');
    try {
      const result = await run();
      if (result.status === 'success') await this.reload();
      else if (result.status === 'offline') this.notice.set(MESSAGES.networkRequired);
      else if (result.status === 'failed') this.notice.set(MESSAGES.saveFailed);
      else {
        await this.reload();
        this.notice.set(MESSAGES.unknownResult);
      }
    } catch (error) {
      this.showError(error);
    } finally {
      this.busy.set(false);
    }
  }

  private showError(error: unknown): void {
    this.notice.set(error instanceof PlanError ? error.message : MESSAGES.saveFailed);
  }
}
