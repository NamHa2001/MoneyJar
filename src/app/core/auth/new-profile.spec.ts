import { buildNewProfile } from './new-profile';

describe('buildNewProfile', () => {
  it('tạo hồ sơ user mới, chưa có hũ, theo tháng Việt Nam', () => {
    const profile = buildNewProfile(' Duy ', 'Duy@x.vn', new Date('2026-12-31T18:00:00Z'));

    expect(profile.displayName).toBe('Duy');
    expect(profile.emailLower).toBe('duy@x.vn');
    expect(profile.role).toBe('user');
    expect(profile.jarIds).toEqual([]);
    expect(profile.planVersion).toBe(0);
    expect(profile.currentMonthKey).toBe('2027-01');
    expect(profile.registrationMonthKey).toBe('2027-01');
  });
});
