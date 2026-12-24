import { InjectionToken } from '@angular/core';
import { initializeApp } from 'firebase/app';
import { Auth, connectAuthEmulator, getAuth } from 'firebase/auth';
import {
  Firestore,
  connectFirestoreEmulator,
  initializeFirestore,
  memoryLocalCache,
} from 'firebase/firestore';
import { environment } from '../../../environments/environment';

// Cổng Emulator, khớp với firebase.json
const EMULATOR_HOST = '127.0.0.1';
const AUTH_EMULATOR_PORT = 9099;
const FIRESTORE_EMULATOR_PORT = 8180;

const app = initializeApp(environment.firebase);

// Auth và Firestore chỉ khởi tạo một lần, các lần inject sau dùng lại
let auth: Auth | undefined;
let db: Firestore | undefined;

function getAppAuth(): Auth {
  if (!auth) {
    auth = getAuth(app);
    if (environment.useEmulators) {
      connectAuthEmulator(auth, `http://${EMULATOR_HOST}:${AUTH_EMULATOR_PORT}`, {
        disableWarnings: true,
      });
    }
  }
  return auth;
}

// SRS 5.2: mặc định dùng cache trong bộ nhớ
function getAppFirestore(): Firestore {
  if (!db) {
    db = initializeFirestore(app, { localCache: memoryLocalCache() });
    if (environment.useEmulators) {
      connectFirestoreEmulator(db, EMULATOR_HOST, FIRESTORE_EMULATOR_PORT);
    }
  }
  return db;
}

// Dùng trong service: private auth = inject(FIREBASE_AUTH)
export const FIREBASE_AUTH = new InjectionToken<Auth>('FIREBASE_AUTH', {
  providedIn: 'root',
  factory: getAppAuth,
});

// Dùng trong service: private db = inject(FIRESTORE)
export const FIRESTORE = new InjectionToken<Firestore>('FIRESTORE', {
  providedIn: 'root',
  factory: getAppFirestore,
});
