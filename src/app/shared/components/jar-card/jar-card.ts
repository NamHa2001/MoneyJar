import { Component, computed, input, output } from '@angular/core';
import { IonButton, IonIcon } from '@ionic/angular';
import { addIcons } from 'ionicons';
import { ellipsisVertical } from 'ionicons/icons';
import { registerJarIcons } from '../../../core/icons';
import { Jar } from '../../../core/models/jar';
import { VndPipe } from '../../pipes/vnd.pipe';
import { JarArt } from '../jar-art/jar-art';

@Component({
  selector: 'app-jar-card',
  imports: [IonButton, IonIcon, JarArt, VndPipe],
  template: `
    <app-jar-art [icon]="jar().icon" [color]="jar().color" />
    <div class="info">
      <strong>{{ jar().name }}</strong>
      <small>{{ jar().balance | vnd }}</small>
    </div>
    <div class="bar" aria-hidden="true">
      <span [style.width.%]="progress()" [style.background]="jar().color"></span>
    </div>
    <strong class="percent" [style.--jar]="jar().color">{{ jar().allocationPercent }}%</strong>
    <ion-button
      fill="clear"
      color="dark"
      [attr.aria-label]="'Tùy chọn hũ ' + jar().name"
      (click)="menu.emit()"
    >
      <ion-icon slot="icon-only" name="ellipsis-vertical"></ion-icon>
    </ion-button>
  `,
  styles: `
    :host {
      display: grid;
      grid-template-columns: auto minmax(120px, 1fr) minmax(0, 2fr) auto auto;
      align-items: center;
      gap: 16px;
      padding: 16px 0;
      border-bottom: 1px solid var(--mj-line);
    }

    .info {
      display: flex;
      flex-direction: column;
      gap: 4px;
      min-width: 0;
      font-size: 16px;
    }

    small {
      color: var(--mj-text-2);
      font-size: 14px;
    }

    // Số dư so với ngân sách tháng
    .bar {
      height: 8px;
      border-radius: 4px;
      background: #efedf6;
      overflow: hidden;

      span {
        display: block;
        height: 100%;
        border-radius: 4px;
      }
    }

    // Ô tỷ lệ nền nhạt cùng màu hũ
    .percent {
      min-width: 60px;
      padding: 6px 12px;
      border-radius: 10px;
      background: color-mix(in srgb, var(--jar) 12%, #fff);
      color: color-mix(in srgb, var(--jar) 80%, #000);
      font-size: 14px;
      text-align: center;
    }

    @media (max-width: 767px) {
      :host {
        grid-template-columns: auto minmax(0, 1fr) auto auto;
        gap: 12px;
      }

      .bar {
        display: none;
      }
    }
  `,
})
export class JarCard {
  readonly jar = input.required<Jar>();
  readonly menu = output<void>();
  // Phần trăm số dư so với ngân sách tháng, dùng cho thanh tiến độ
  readonly progress = computed(() => {
    const { balance, availableBudget } = this.jar();
    return availableBudget > 0 ? Math.min(100, Math.max(0, (balance / availableBudget) * 100)) : 0;
  });

  constructor() {
    addIcons({ ellipsisVertical });
    registerJarIcons();
  }
}
