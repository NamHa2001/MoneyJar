import { Component, input, output } from '@angular/core';
import { IonButton, IonIcon } from '@ionic/angular';
import { addIcons } from 'ionicons';
import { ellipsisVertical } from 'ionicons/icons';
import { registerJarIcons } from '../../../core/icons';
import { Jar } from '../../../core/models/jar';
import { VndPipe } from '../../pipes/vnd.pipe';

@Component({
  selector: 'app-jar-card',
  imports: [IonButton, IonIcon, VndPipe],
  template: `
    <span class="badge" [style.color]="jar().color">
      <ion-icon [name]="jar().icon" aria-hidden="true"></ion-icon>
    </span>
    <div class="info">
      <strong>{{ jar().name }}</strong>
      <small>{{ jar().balance | vnd }}</small>
    </div>
    <strong class="percent">{{ jar().allocationPercent }}%</strong>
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
      display: flex;
      align-items: center;
      gap: 12px;
      padding: 12px 0;
      border-bottom: 1px solid var(--mj-line);
    }

    .badge {
      position: relative;
      display: grid;
      flex-shrink: 0;
      place-items: center;
      width: 40px;
      height: 40px;
      border-radius: var(--mj-r-control);
      font-size: 20px;
    }

    // Nền nhạt cùng màu với icon của hũ
    .badge::before {
      position: absolute;
      inset: 0;
      border-radius: inherit;
      background: currentColor;
      opacity: 0.12;
      content: '';
    }

    .info {
      flex: 1;
      display: flex;
      flex-direction: column;
      gap: 2px;
      min-width: 0;
      font-size: 15px;
    }

    small {
      color: var(--mj-muted);
      font-size: 13px;
    }

    .percent {
      padding: 4px 12px;
      border-radius: var(--mj-r-tag);
      background: var(--mj-accent-soft);
      color: var(--mj-accent-ink);
      font-size: 13px;
      font-weight: 600;
    }
  `,
})
export class JarCard {
  readonly jar = input.required<Jar>();
  readonly menu = output<void>();

  constructor() {
    addIcons({ ellipsisVertical });
    registerJarIcons();
  }
}
