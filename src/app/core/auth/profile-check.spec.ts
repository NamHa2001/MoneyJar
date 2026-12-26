import { ProfileCheck } from './profile-check';

describe('ProfileCheck', () => {
  it('chỉ kiểm tra 1 lần cho mỗi lần đăng nhập', async () => {
    const profileCheck = new ProfileCheck();
    let count = 0;
    const check = async () => {
      count++;
    };

    await profileCheck.run('u1', check);
    await profileCheck.run('u1', check);
    expect(count).toBe(1);

    profileCheck.reset();
    await profileCheck.run('u1', check);
    expect(count).toBe(2);
  });

  it('kiểm tra lỗi thì lần sau làm lại', async () => {
    const profileCheck = new ProfileCheck();
    let count = 0;
    const check = async () => {
      count++;
      throw new Error('lỗi');
    };

    await expect(profileCheck.run('u1', check)).rejects.toThrow();
    await expect(profileCheck.run('u1', check)).rejects.toThrow();
    expect(count).toBe(2);
  });
});
