import { Injectable, inject } from '@angular/core';
import { CollectionReference, Timestamp, getDoc, getDocs, query, where } from 'firebase/firestore';
import { FIRESTORE } from '../core/firebase/firebase';
import { expensesCol, incomesCol, monthDoc, transfersCol, userDoc } from '../core/firebase/paths';
import { vietnamMonthKey } from '../core/time/month-key';
import { addDays, vietnamDayKey, vietnamStartOfDay } from '../core/time/date';
import { JarService } from '../jars/jar.service';
import {
  JarStat,
  WeekStat,
  closedMonthStats,
  currentMonthStats,
  monthOptions,
  weeklyTotals,
} from './stats';

export interface MonthStats {
  months: string[];
  jars: JarStat[];
  isCurrent: boolean;
  weeks: WeekStat[];
}

@Injectable({ providedIn: 'root' })
export class AnalyticsService {
  private readonly db = inject(FIRESTORE);
  private readonly jarService = inject(JarService);

  async load(uid: string, monthKey: string, now = new Date()): Promise<MonthStats> {
    const current = vietnamMonthKey(now);
    const profile = (await getDoc(userDoc(this.db, uid))).data();
    if (!profile) throw new Error('Chưa có hồ sơ người dùng');

    const ofMonth = async <T>(col: CollectionReference<T>) =>
      (await getDocs(query(col, where('monthKey', '==', monthKey)))).docs.map((d) => d.data());
    const [plan, incomes, expenses, transfers] = await Promise.all([
      this.jarService.loadPlan(uid),
      ofMonth(incomesCol(this.db, uid)),
      ofMonth(expensesCol(this.db, uid)),
      ofMonth(transfersCol(this.db, uid)),
    ]);
    const data = { jars: plan.drafts, incomes, expenses, transfers };
    const months = monthOptions(profile.registrationMonthKey, current);
    const weeks = weeklyTotals(expenses, monthKey);

    if (monthKey === current) {
      const from = vietnamStartOfDay(addDays(vietnamDayKey(now), -6));
      const recent = await getDocs(
        query(expensesCol(this.db, uid), where('date', '>=', Timestamp.fromDate(from))),
      );
      return {
        months,
        weeks,
        jars: currentMonthStats(
          data,
          recent.docs.map((d) => d.data()),
          now,
        ),
        isCurrent: true,
      };
    }

    // Tháng bỏ trống không có bản chốt: không có dữ liệu
    const snapshot = (await getDoc(monthDoc(this.db, uid, monthKey))).data();
    return {
      months,
      weeks,
      jars: snapshot ? closedMonthStats(data, snapshot) : [],
      isCurrent: false,
    };
  }
}
