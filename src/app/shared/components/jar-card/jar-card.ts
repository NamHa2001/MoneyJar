import { Component, input, output } from '@angular/core';
import { IonButton, IonIcon } from '@ionic/angular';
import { addIcons } from 'ionicons';
import { ellipsisVertical } from 'ionicons/icons';
import { Jar } from '../../../core/models/jar';
import { VndPipe } from '../../pipes/vnd.pipe';

@Component({
  selector: 'app-jar-card',
  imports: [IonButton, IonIcon, VndPipe],
  template: `
    <span class="badge" [style.background]="jar().color"></span>
    <div class="info">
      <strong>{{ jar().name }}</strong>
      <small>{{ jar().balance | vnd }}</small>
    </div>
    <strong>{{ jar().allocationPercent }}%</strong>
    <ion-button fill="clear" color="dark" [attr.aria-label]="jar().name" (click)="menu.emit()">
      <ion-icon slot="icon-only" name="ellipsis-vertical"></ion-icon>
    </ion-button>
  `,
  styles: `
    :host { display: flex; align-items: center; gap: 12px; padding: 6px 0; }
    .badge { width: 32px; height: 32px; border-radius: 50%; }
    .info { flex: 1; display: flex; flex-direction: column; }
    small { color: var(--ion-color-medium); }
  `,
})
export class JarCard {
  readonly jar = input.required<Jar>();
  readonly menu = output<void>();

  constructor() {
    addIcons({ ellipsisVertical });
  }
}