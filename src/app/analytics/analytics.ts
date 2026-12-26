import { Component, ElementRef, OnDestroy, effect, inject, signal, viewChild } from '@angular/core';
import {
  IonContent,
  IonHeader,
  IonItem,
  IonLabel,
  IonList,
  IonSelect,
  IonSelectOption,
  IonTitle,
  IonToolbar,
} from '@ionic/angular';
import { BarController, BarElement, CategoryScale, Chart, LinearScale, Tooltip } from 'chart.js';
import { FIREBASE_AUTH } from '../core/firebase/firebase';
import { Forecast } from '../core/logic/forecast';
import { MESSAGES } from '../core/messages';
import { NetworkStatus } from '../core/network/network-status';
import { vietnamMonthKey } from '../core/time/month-key';
import { NoticeBox } from '../shared/components/notice-box/notice-box';
import { DayMonthPipe } from '../shared/pipes/day-month.pipe';
import { VndPipe } from '../shared/pipes/vnd.pipe';
import { AnalyticsService, MonthStats } from './analytics.service';

Chart.register(BarController, BarElement, CategoryScale, LinearScale, Tooltip);

@Component({
  selector: 'app-analytics',
  imports: [
    DayMonthPipe,
    IonContent,
    IonHeader,
    IonItem,
    IonLabel,
    IonList,
    IonSelect,
    IonSelectOption,
    IonTitle,
    IonToolbar,
    NoticeBox,
    VndPipe,
  ],
  templateUrl: './analytics.html',
})
export class AnalyticsPage implements OnDestroy {
  private readonly auth = inject(FIREBASE_AUTH);
  private readonly service = inject(AnalyticsService);
  private readonly network = inject(NetworkStatus);

  readonly messages = MESSAGES;
  readonly month = signal(vietnamMonthKey(new Date()));
  readonly stats = signal<MonthStats | null>(null);
  readonly notice = signal('');

  private readonly canvas = viewChild<ElementRef<HTMLCanvasElement>>('chart');
  private chart?: Chart;
  private readonly weekCanvas = viewChild<ElementRef<HTMLCanvasElement>>('weekChart');
  private weekChart?: Chart;

  constructor() {
    effect(() => {
      const canvas = this.canvas()?.nativeElement;
      const jars = this.stats()?.jars ?? [];
      this.chart?.destroy();
      if (!canvas) return;
      this.chart = new Chart(canvas, {
        type: 'bar',
        data: {
          labels: jars.map((j) => j.name),
          datasets: [{ data: jars.map((j) => j.spent), backgroundColor: jars.map((j) => j.color) }],
        },
      });
    });

    effect(() => {
      const canvas = this.weekCanvas()?.nativeElement;
      const weeks = this.stats()?.weeks ?? [];
      this.weekChart?.destroy();
      if (!canvas) return;
      this.weekChart = new Chart(canvas, {
        type: 'bar',
        data: {
          labels: weeks.map((w) => w.label),
          datasets: [{ data: weeks.map((w) => w.amount), backgroundColor: '#2563EB' }],
        },
      });
    });
  }

  // Ionic giữ lại trang cũ nên tải lại mỗi lần vào trang, không dùng ngOnInit
  ionViewWillEnter(): Promise<void> {
    return this.load(this.month());
  }

  ngOnDestroy(): void {
    this.chart?.destroy();
    this.weekChart?.destroy();
  }

  async load(month: string): Promise<void> {
    this.month.set(month);
    this.notice.set('');
    await this.auth.authStateReady();
    const uid = this.auth.currentUser?.uid;
    if (!uid) return;
    if (!this.network.online()) {
      this.notice.set(MESSAGES.networkRequired);
      return;
    }
    try {
      const stats = await this.service.load(uid, month);
      if (this.month() === month) this.stats.set(stats);
    } catch {
      this.notice.set(MESSAGES.loadFailed);
    }
  }

  label(month: string): string {
    const [year, m] = month.split('-');
    return `${m}/${year}`;
  }

  date(forecast: Extract<Forecast, { kind: 'days' }>): Date {
    return new Date(`${forecast.runOutDay}T00:00:00+07:00`);
  }
}
