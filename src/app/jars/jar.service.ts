import { Injectable, inject } from '@angular/core';
import { Transaction, doc, getDoc, getDocs, serverTimestamp } from 'firebase/firestore';
import { FIRESTORE } from '../core/firebase/firebase';
import { jarDoc, jarTemplatesCol, jarsCol, userDoc } from '../core/firebase/paths';
import { MESSAGES } from '../core/messages';
import { JarTemplate } from '../core/models';
import { readCycle, writeRollover } from '../core/month/cycle';
import { WriteResult, WriteService } from '../core/write/write.service';
import { JarDraft, JarPlan, PlanError, canSavePlan, sortJars } from './jar-plan';

@Injectable({ providedIn: 'root' })
export class JarService {
  private readonly db = inject(FIRESTORE);
  private readonly writer = inject(WriteService);

  async loadPlan(uid: string): Promise<JarPlan> {
    const profile = (await getDoc(userDoc(this.db, uid))).data();
    if (!profile) throw new Error('Chưa có hồ sơ người dùng');

    const drafts = await Promise.all(
      profile.jarIds.map(async (id): Promise<JarDraft> => {
        const data = (await getDoc(jarDoc(this.db, uid, id))).data();
        if (!data) throw new Error(`Thiếu hũ ${id} có trong jarIds`);
        return { ...data, id, isNew: false };
      }),
    );
    return { drafts: sortJars(drafts), removedIds: [], planVersion: profile.planVersion };
  }

  async loadTemplates(): Promise<(JarTemplate & { id: string })[]> {
    return (await getDocs(jarTemplatesCol(this.db))).docs.map((d) => ({ id: d.id, ...d.data() }));
  }

  // Sinh ID trước khi ghi để lần gửi lại dùng cùng ID (SRS A.5)
  newJarId(uid: string): string {
    return doc(jarsCol(this.db, uid)).id;
  }

  // Lưu cả kế hoạch trong một transaction
  savePlan(uid: string, plan: JarPlan, now = new Date()): Promise<WriteResult<void>> {
    if (!canSavePlan(plan)) return Promise.reject(new Error('Kế hoạch hũ không hợp lệ'));

    return this.writer.runWrite(async (tx) => {
      const cycle = await this.readForPlan(tx, uid, plan.planVersion, now);
      const current = new Map(cycle.jars.map((j) => [j.id, j.data]));

      // Số dư và lịch sử phải còn đúng như lúc người dùng xác nhận
      const known = new Set([...plan.drafts.map((j) => j.id), ...plan.removedIds]);
      if ([...current.keys()].some((id) => !known.has(id))) this.stale();
      for (const id of plan.removedIds) {
        const jar = current.get(id);
        if (!jar || jar.hasHistory) this.stale();
        if (jar.balance !== 0) throw new PlanError(MESSAGES.moveBalanceFirst);
      }
      for (const draft of plan.drafts) {
        const jar = current.get(draft.id);
        if (!draft.isNew && !jar) this.stale();
        if (jar?.isActive && !draft.isActive) {
          if (!jar.hasHistory) this.stale();
          if (jar.balance !== 0) throw new PlanError(MESSAGES.moveBalanceFirst);
        }
      }

      writeRollover(tx, this.db, uid, cycle);
      for (const id of plan.removedIds) tx.delete(jarDoc(this.db, uid, id));
      for (const draft of plan.drafts) {
        const { id, isNew, name, allocationPercent, color, icon, isActive, sortOrder } = draft;
        const edited = { name: name.trim(), allocationPercent, color, icon, isActive, sortOrder };
        if (isNew) {
          tx.set(jarDoc(this.db, uid, id), {
            ...edited,
            balance: 0,
            availableBudget: 0,
            hasHistory: false,
          });
        } else {
          tx.update(jarDoc(this.db, uid, id), edited);
        }
      }
      this.writeProfile(
        tx,
        uid,
        plan.drafts.map((j) => j.id),
        plan.planVersion,
      );
    });
  }

  // Chỉ sao chép mẫu khi tài khoản không còn hũ nào (SRS 4). ids cùng độ dài template.jars.
  applyTemplate(
    uid: string,
    template: JarTemplate,
    ids: string[],
    planVersion: number,
    now = new Date(),
  ): Promise<WriteResult<void>> {
    return this.writer.runWrite(async (tx) => {
      const cycle = await this.readForPlan(tx, uid, planVersion, now);
      if (cycle.profile.jarIds.length > 0) this.stale();

      writeRollover(tx, this.db, uid, cycle);
      template.jars.forEach(({ name, allocationPercent, color, icon, sortOrder }, i) => {
        tx.set(jarDoc(this.db, uid, ids[i]), {
          name,
          allocationPercent,
          color,
          icon,
          sortOrder,
          balance: 0,
          availableBudget: 0,
          isActive: true,
          hasHistory: false,
        });
      });
      this.writeProfile(tx, uid, ids, planVersion);
    });
  }

  private async readForPlan(tx: Transaction, uid: string, planVersion: number, now: Date) {
    const cycle = await readCycle(tx, this.db, uid, now);
    if (cycle.profile.planVersion !== planVersion) this.stale();
    return cycle;
  }

  private writeProfile(tx: Transaction, uid: string, jarIds: string[], planVersion: number): void {
    tx.update(userDoc(this.db, uid), {
      jarIds,
      planVersion: planVersion + 1,
      updatedAt: serverTimestamp(),
    });
  }

  private stale(): never {
    throw new PlanError(MESSAGES.planChangedElsewhere);
  }
}
