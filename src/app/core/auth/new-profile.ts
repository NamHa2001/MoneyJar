import { WithFieldValue, serverTimestamp } from 'firebase/firestore';
import { UserProfile } from '../models';
import { vietnamMonthKey } from '../time/month-key';
import { buildDisplayName, buildSearchKeys } from './profile-fields';

// SRS 5.3: hồ sơ tạo lần đầu, vai trò user, chưa có hũ
export function buildNewProfile(
  name: string | null | undefined,
  email: string,
  now: Date,
): WithFieldValue<UserProfile> {
  const displayName = buildDisplayName(name, email);
  const monthKey = vietnamMonthKey(now);

  return {
    displayName,
    displayNameLower: displayName.toLowerCase(),
    email,
    emailLower: email.toLowerCase(),
    searchKeys: buildSearchKeys(displayName, email),
    role: 'user',
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
    registrationMonthKey: monthKey,
    currentMonthKey: monthKey,
    jarIds: [],
    planVersion: 0,
  };
}
