import { TestBed } from '@angular/core/testing';
import { FIREBASE_AUTH, FIRESTORE } from './firebase';

describe('Firebase', () => {
  it('should provide Auth and Firestore of the same app', () => {
    const auth = TestBed.inject(FIREBASE_AUTH);
    const db = TestBed.inject(FIRESTORE);
    expect(auth.app.options.projectId).toBe(db.app.options.projectId);
  });
});
