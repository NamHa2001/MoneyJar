import { Injectable, inject } from '@angular/core';
import {
  GoogleAuthProvider,
  User,
  browserLocalPersistence,
  browserSessionPersistence,
  createUserWithEmailAndPassword,
  sendPasswordResetEmail,
  setPersistence,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
  updateProfile,
} from 'firebase/auth';
import { FIREBASE_AUTH, FIRESTORE } from '../firebase/firebase';
import { userDoc } from '../firebase/paths';
import { WriteService } from '../write/write.service';
import { toProfileError } from './auth-error';
import { isValidDisplayName } from './display-name';
import { buildNewProfile } from './new-profile';
import { ProfileCheck } from './profile-check';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly auth = inject(FIREBASE_AUTH);
  private readonly db = inject(FIRESTORE);
  private readonly writer = inject(WriteService);
  private readonly profileCheck = new ProfileCheck();

  get currentUser(): User | null {
    return this.auth.currentUser;
  }

  // Chờ Firebase khôi phục phiên đã ghi nhớ
  async restoreSession(): Promise<User | null> {
    await this.auth.authStateReady();
    return this.auth.currentUser;
  }

  async register(name: string, email: string, password: string, remember: boolean): Promise<void> {
    // Kiểm tra trước khi tạo tài khoản Auth
    if (!isValidDisplayName(name)) {
      throw Object.assign(new Error('invalid display name'), {
        code: 'moneyjar/invalid-display-name',
      });
    }
    await this.applyRemember(remember);
    const { user } = await createUserWithEmailAndPassword(this.auth, email, password);
    // Lưu tên vào Auth để lần thử tạo hồ sơ lại vẫn còn tên
    await updateProfile(user, { displayName: name.trim() });
    await this.ensureProfile(user);
  }

  async login(email: string, password: string, remember: boolean): Promise<void> {
    await this.applyRemember(remember);
    const { user } = await signInWithEmailAndPassword(this.auth, email, password);
    await this.ensureProfile(user);
  }

  async loginWithGoogle(remember: boolean): Promise<void> {
    // Không await giữa hai lệnh, để trình duyệt không chặn popup
    const saved = this.applyRemember(remember);
    const popup = signInWithPopup(this.auth, new GoogleAuthProvider());
    const [, { user }] = await Promise.all([saved, popup]);
    await this.ensureProfile(user);
  }

  async resetPassword(email: string): Promise<void> {
    try {
      await sendPasswordResetEmail(this.auth, email);
    } catch (error) {
      // SRS 5.3: không để lộ email nào đã đăng ký
      if ((error as { code?: string }).code !== 'auth/user-not-found') {
        throw error;
      }
    }
  }

  logout(): Promise<void> {
    this.profileCheck.reset();
    return signOut(this.auth);
  }

  // Chỉ tạo hồ sơ còn thiếu, không ghi đè hồ sơ đã có
  ensureProfile(user: User): Promise<void> {
    return this.profileCheck.run(user.uid, async () => {
      const result = await this.writer
        .runWrite(async (transaction) => {
          const ref = userDoc(this.db, user.uid);
          const snapshot = await transaction.get(ref);
          if (!snapshot.exists()) {
            transaction.set(ref, buildNewProfile(user.displayName, user.email ?? '', new Date()));
          }
        })
        .catch((error: unknown) => {
          throw toProfileError(error);
        });

      if (result.status === 'offline') {
        // authErrorMessage đổi mã này thành networkRequired
        throw Object.assign(new Error('offline'), { code: 'unavailable' });
      }
      if (result.status !== 'success') {
        throw Object.assign(new Error('profile create failed'), {
          code: 'moneyjar/profile-create-failed',
        });
      }
    });
  }

  // Gọi ở mỗi lần đăng nhập
  private applyRemember(remember: boolean): Promise<void> {
    this.profileCheck.reset();
    const persistence = remember ? browserLocalPersistence : browserSessionPersistence;
    return setPersistence(this.auth, persistence);
  }
}
