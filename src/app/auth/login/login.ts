import { Component, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import {
  IonButton,
  IonCheckbox,
  IonContent,
  IonIcon,
  IonImg,
  IonInput,
  IonInputPasswordToggle,
  IonSpinner,
} from '@ionic/angular';
import { addIcons } from 'ionicons';
import {
  arrowBack,
  arrowForward,
  eyeOffOutline,
  eyeOutline,
  headsetOutline,
  informationCircleOutline,
  lockClosedOutline,
  mailOutline,
  paperPlaneOutline,
  personOutline,
  wallet,
} from 'ionicons/icons';
import { AdminSession, homeUrl } from '../../core/admin/admin-session';
import { authErrorMessage } from '../../core/auth/auth-error';
import { AuthService } from '../../core/auth/auth-service';
import { isValidDisplayName } from '../../core/auth/display-name';
import { MESSAGES } from '../../core/messages';

type Mode = 'login' | 'register' | 'forgot';

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const HEADINGS: Record<Mode, { title: string; subtitle: string }> = {
  login: { title: 'Chào mừng trở lại', subtitle: 'Đăng nhập để quản lý chi tiêu của bạn' },
  register: { title: 'Tạo tài khoản', subtitle: 'Bắt đầu hành trình tiết kiệm cùng MoneyJar' },
  forgot: {
    title: 'Quên mật khẩu?',
    subtitle: 'Nhập email để nhận hướng dẫn đặt lại mật khẩu',
  },
};

// Hình minh họa bên phải form theo từng màn
const ART: Record<Mode, string> = {
  login: 'images/3d/piggy-coin.webp',
  register: 'images/3d/piggy-star.webp',
  forgot: 'images/3d/envelope-lock.webp',
};

@Component({
  selector: 'app-login',
  imports: [
    IonButton,
    IonCheckbox,
    IonContent,
    IonIcon,
    IonImg,
    IonInput,
    IonInputPasswordToggle,
    IonSpinner,
  ],
  templateUrl: './login.html',
  styleUrl: './login.scss',
  host: { class: 'ion-page' },
})
export class LoginPage {
  private readonly authService = inject(AuthService);
  private readonly router = inject(Router);
  private readonly adminSession = inject(AdminSession);

  readonly messages = MESSAGES;
  readonly headings = HEADINGS;
  readonly art = ART;

  readonly mode = signal<Mode>('login');
  readonly name = signal('');
  readonly email = signal('');
  readonly password = signal('');
  readonly confirm = signal('');
  readonly remember = signal(true);
  readonly busy = signal(false);
  readonly error = signal('');
  readonly resetSent = signal(false);
  readonly support = signal(false);
  // Đã đăng nhập nhưng chưa tạo được hồ sơ
  readonly retry = signal(false);

  constructor() {
    addIcons({
      arrowBack,
      arrowForward,
      eyeOffOutline,
      eyeOutline,
      headsetOutline,
      informationCircleOutline,
      lockClosedOutline,
      mailOutline,
      paperPlaneOutline,
      personOutline,
      wallet,
    });
  }

  // Đã đăng nhập mà vào /login thì chuyển thẳng về /home
  async ionViewWillEnter(): Promise<void> {
    this.password.set('');
    this.confirm.set('');
    if (await this.authService.restoreSession()) {
      await this.retryProfile();
    } else {
      this.retry.set(false);
    }
  }

  text(event: { detail: { value?: string | number | null } }): string {
    return String(event.detail.value ?? '');
  }

  show(mode: Mode): void {
    this.mode.set(mode);
    this.password.set('');
    this.confirm.set('');
    this.error.set('');
    this.resetSent.set(false);
  }

  submit(event: Event): void {
    event.preventDefault();

    const invalid = this.validate();
    if (invalid) {
      this.error.set(invalid);
      return;
    }

    const email = this.email().trim();
    void this.run(async () => {
      if (this.mode() === 'forgot') {
        await this.authService.resetPassword(email);
        this.resetSent.set(true);
        return;
      }
      if (this.mode() === 'register') {
        await this.authService.register(this.name(), email, this.password(), this.remember());
      } else {
        await this.authService.login(email, this.password(), this.remember());
      }
      await this.goHome();
    });
  }

  google(): void {
    void this.run(async () => {
      await this.authService.loginWithGoogle(this.remember());
      await this.goHome();
    });
  }

  retryProfile(): Promise<void> {
    return this.run(async () => {
      const user = this.authService.currentUser;
      if (user) {
        await this.authService.ensureProfile(user);
        await this.goHome();
      }
    });
  }

  async cancelRetry(): Promise<void> {
    await this.authService.logout();
    this.retry.set(false);
    this.show('login');
  }

  private async goHome(): Promise<void> {
    this.retry.set(false);
    const user = this.authService.currentUser;
    const kind = user ? await this.adminSession.kind(user) : 'user';
    // SRS 8: Admin dùng mật khẩu hoặc Google chưa xác minh thì không mở trang nào
    if (kind === 'blocked') {
      await this.authService.logout();
      this.error.set(MESSAGES.adminGoogleRequired);
      return;
    }
    await this.router.navigateByUrl(homeUrl(kind));
  }

  private validate(): string {
    const mode = this.mode();
    if (mode === 'register' && !isValidDisplayName(this.name())) {
      return MESSAGES.invalidDisplayName;
    }
    if (!EMAIL_PATTERN.test(this.email().trim())) {
      return MESSAGES.invalidEmail;
    }
    if (mode === 'login' && !this.password()) {
      return MESSAGES.loginFailed;
    }
    if (mode === 'register' && this.password().length < 6) {
      return MESSAGES.shortPassword;
    }
    if (mode === 'register' && this.password() !== this.confirm()) {
      return MESSAGES.passwordMismatch;
    }
    return '';
  }

  private async run(action: () => Promise<void>): Promise<void> {
    if (this.busy()) {
      return;
    }
    this.error.set('');
    this.busy.set(true);
    try {
      if (!navigator.onLine) {
        throw { code: 'unavailable' };
      }
      await action();
    } catch (error) {
      const installed = window.matchMedia?.('(display-mode: standalone)').matches ?? false;
      this.error.set(authErrorMessage(error, installed) ?? '');
      // Tài khoản đã có, chỉ cần tạo lại hồ sơ
      this.retry.set(this.authService.currentUser !== null);
    } finally {
      this.busy.set(false);
    }
  }
}
