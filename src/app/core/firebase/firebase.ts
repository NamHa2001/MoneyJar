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

// Dùng trong service: private auth = inject(FIREBASE_AUTH)
export const FIREBASE_AUTH = new InjectionToken<Auth>('FIREBASE_AUTH', {
  providedIn: 'root',
  factory: () => {
    const auth = getAuth(app);
    if (environment.useEmulators) {
      connectAuthEmulator(auth, `http://${EMULATOR_HOST}:${AUTH_EMULATOR_PORT}`, {
        disableWarnings: true,
      });
    }
    return auth;
  },
});

// Dùng trong service: private db = inject(FIRESTORE)
// SRS 5.2: mặc định dùng cache trong bộ nhớ
export const FIRESTORE = new InjectionToken<Firestore>('FIRESTORE', {
  providedIn: 'root',
  factory: () => {
    const db = initializeFirestore(app, { localCache: memoryLocalCache() });
    if (environment.useEmulators) {
      connectFirestoreEmulator(db, EMULATOR_HOST, FIRESTORE_EMULATOR_PORT);
    }
    return db;
  },
});
