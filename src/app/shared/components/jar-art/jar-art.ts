import { Component, computed, input } from '@angular/core';
import { IonIcon, IonImg } from '@ionic/angular';
import { registerJarIcons } from '../../../core/icons';

// Icon hũ có hình 3D tương ứng thì hiện hình, còn lại hiện Ionicon. Dữ liệu vẫn lưu tên Ionicon.
const ART: Record<string, string> = {
  'restaurant-outline': 'icon-food',
  'fast-food-outline': 'icon-food',
  'home-outline': 'icon-home',
  'bus-outline': 'icon-scooter',
  'car-outline': 'icon-scooter',
  'bicycle-outline': 'icon-scooter',
  'school-outline': 'icon-school',
  'book-outline': 'icon-school',
  'game-controller-outline': 'icon-game',
  'shield-checkmark-outline': 'icon-shield',
  'wallet-outline': 'icon-wallet-sprout',
};

@Component({
  selector: 'app-jar-art',
  imports: [IonIcon, IonImg],
  template: `
    @if (art(); as src) {
      <ion-img [src]="src" alt=""></ion-img>
    } @else {
      <ion-icon [name]="icon()" aria-hidden="true"></ion-icon>
    }
  `,
  host: { '[style.color]': 'color()', '[class]': 'size()' },
  styles: `
    // Ô bo tròn, nền nhạt cùng màu hũ
    :host {
      position: relative;
      display: grid;
      flex-shrink: 0;
      place-items: center;
      width: 48px;
      height: 48px;
      border-radius: 14px;
      font-size: 24px;
    }

    :host::before {
      position: absolute;
      inset: 0;
      border-radius: inherit;
      background: currentColor;
      opacity: 0.12;
      content: '';
    }

    ion-img {
      position: relative;
      width: 80%;
      height: 80%;
    }

    ion-img::part(image) {
      object-fit: contain;
    }

    ion-icon {
      position: relative;
    }

    :host(.sm) {
      width: 40px;
      height: 40px;
      border-radius: 12px;
      font-size: 20px;
    }

    :host(.lg) {
      width: 64px;
      height: 64px;
      border-radius: 16px;
      font-size: 32px;
    }
  `,
})
export class JarArt {
  readonly icon = input.required<string>();
  readonly color = input('#6a3fd0');
  readonly size = input<'sm' | 'md' | 'lg'>('md');
  readonly art = computed(() => {
    const name = ART[this.icon()];
    return name ? `images/3d/${name}.webp` : '';
  });

  constructor() {
    registerJarIcons();
  }
}
