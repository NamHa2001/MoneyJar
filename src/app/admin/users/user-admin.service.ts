import { Injectable, inject } from '@angular/core';
import {
  QueryConstraint,
  QueryDocumentSnapshot,
  documentId,
  getCountFromServer,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  startAfter,
  updateDoc,
  where,
} from 'firebase/firestore';
import { normalizeSearch } from '../../core/auth/profile-fields';
import { FIRESTORE } from '../../core/firebase/firebase';
import { userDoc, usersCol } from '../../core/firebase/paths';
import { Role, UserProfile } from '../../core/models';
import { PAGE_SIZE } from '../../core/models/limits';

export interface UserRow {
  uid: string;
  displayName: string;
  email: string;
  role: Role;
  createdAt: Date | null;
}

export interface UserFilter {
  // Dạng YYYY-MM, rỗng là mọi tháng
  month: string;
  keyword: string;
}

export interface UserPage {
  rows: UserRow[];
  // Snapshot cuối trang, null khi đã hết
  cursor: QueryDocumentSnapshot<UserProfile> | null;
}

const toRow = (d: QueryDocumentSnapshot<UserProfile>): UserRow => {
  const data = d.data();
  return {
    uid: d.id,
    displayName: data.displayName,
    email: data.email,
    role: data.role,
    createdAt: data.createdAt?.toDate() ?? null,
  };
};

@Injectable({ providedIn: 'root' })
export class UserAdminService {
  private readonly db = inject(FIRESTORE);

  // AC-39: tổng số hồ sơ trong users
  async total(): Promise<number> {
    return (await getCountFromServer(usersCol(this.db))).data().count;
  }

  // SRS 9: một truy vấn, sắp displayNameLower, emailLower, UID, mỗi trang 50 hồ sơ
  async page(
    filter: UserFilter,
    after: QueryDocumentSnapshot<UserProfile> | null,
  ): Promise<UserPage> {
    const parts: QueryConstraint[] = [];
    const keyword = normalizeSearch(filter.keyword);
    if (keyword) parts.push(where('searchKeys', 'array-contains', keyword));
    if (filter.month) parts.push(where('registrationMonthKey', '==', filter.month));
    parts.push(orderBy('displayNameLower'), orderBy('emailLower'), orderBy(documentId()));
    if (after) parts.push(startAfter(after));
    parts.push(limit(PAGE_SIZE));

    const snap = await getDocs(query(usersCol(this.db), ...parts));
    const docs = snap.docs;
    return {
      rows: docs.map(toRow),
      cursor: docs.length === PAGE_SIZE ? docs[docs.length - 1] : null,
    };
  }

  // Đọc hết các trang theo cùng bộ lọc, dùng cho xuất CSV
  async all(filter: UserFilter): Promise<UserRow[]> {
    const rows: UserRow[] = [];
    let cursor: QueryDocumentSnapshot<UserProfile> | null = null;
    do {
      const result: UserPage = await this.page(filter, cursor);
      rows.push(...result.rows);
      cursor = result.cursor;
    } while (cursor);
    return rows;
  }

  // Rules chỉ cho đổi role và updatedAt trên hồ sơ người khác
  async setRole(uid: string, role: Role): Promise<void> {
    await updateDoc(userDoc(this.db, uid), { role, updatedAt: serverTimestamp() });
  }
}
