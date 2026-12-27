import { MESSAGES } from '../messages';

// Lúc này Angular và Ionic chưa chạy nên dựng màn hình bằng HTML thường
const STYLE = `
  body { margin: 0; color: #1e1b3a; font-family: 'Be Vietnam Pro', sans-serif;
    background: radial-gradient(520px 520px at 0% 0%, #ebe4fd 0%, #ebe4fd 50%, transparent 50.5%),
      radial-gradient(640px 640px at 100% 100%, #ede6fd 0%, #ede6fd 50%, transparent 50.5%),
      linear-gradient(135deg, #f4f0fe 0%, #fbf8ff 50%, #fdf6fb 100%); }
  .offline { display: flex; flex-direction: column; min-height: 100vh; padding: 32px 40px; box-sizing: border-box; }
  .offline .brand { display: flex; align-items: center; gap: 12px; font-size: 24px; font-weight: 700; letter-spacing: -0.02em; }
  .offline .brand .jar { color: #6a3fd0; }
  .offline .logo { display: grid; place-items: center; width: 40px; height: 40px; border-radius: 12px;
    background: linear-gradient(135deg, #8257f0, #5b34d4); box-shadow: 0 6px 14px rgba(106, 63, 208, 0.3); }
  .offline main { display: flex; flex: 1; align-items: center; justify-content: center; }
  .offline .card { width: 100%; max-width: 600px; padding: 20px 20px 40px; border-radius: 32px; background: #fff;
    box-shadow: 0 24px 60px rgba(80, 50, 160, 0.12); text-align: center; box-sizing: border-box; }
  .offline .art { position: relative; display: flex; align-items: flex-end; justify-content: center; height: 340px;
    padding-bottom: 32px; border-radius: 24px; overflow: hidden; box-sizing: border-box;
    background: radial-gradient(500px 260px at 50% 105%, #9d76f4 0%, transparent 70%),
      linear-gradient(160deg, #5d34d6 0%, #7a4fe8 55%, #8e65f0 100%); }
  .offline .art::before { position: absolute; bottom: 24px; left: 50%; width: 300px; height: 56px; border-radius: 50%;
    background: linear-gradient(180deg, #f6f0ff, #c9b4fb); box-shadow: 0 8px 0 #a68af0; transform: translateX(-50%); content: ''; }
  .offline .art img { position: relative; width: 230px; height: auto; filter: drop-shadow(0 16px 24px rgba(40, 10, 120, 0.3)); }
  .offline h1 { margin: 32px 0 8px; font-size: 32px; font-weight: 700; letter-spacing: -0.02em; }
  .offline p { margin: 0 0 28px; color: #5e5a72; font-size: 16px; text-wrap: balance; }
  .offline button { display: inline-flex; align-items: center; justify-content: center; gap: 8px; width: 184px; height: 48px;
    border: 0; border-radius: 10px; background: linear-gradient(135deg, #8257f0, #5b34d4);
    box-shadow: 0 8px 20px rgba(106, 63, 208, 0.28); color: #fff; font: inherit; font-size: 16px; font-weight: 700; cursor: pointer; }
  @media (max-width: 599px) {
    .offline { padding: 16px; }
    .offline .card { padding: 12px 12px 28px; border-radius: 24px; }
    .offline .art { height: 260px; }
    .offline .art::before { width: 220px; height: 44px; }
    .offline .art img { width: 170px; }
    .offline h1 { font-size: 26px; }
    .offline p { font-size: 14px; }
  }
`;

// Icon wallet của Ionicons
const LOGO = `<svg width="20" height="20" viewBox="0 0 512 512" fill="#fff" aria-hidden="true">
  <path d="M95.5 104h320a88 88 0 0 1 11.18.71 66 66 0 0 0-77.51-55.56L86 94.08h-.3a66 66 0 0 0-41.07 26.13A87.57 87.57 0 0 1 95.5 104M415.5 128h-320a64.07 64.07 0 0 0-64 64v192a64.07 64.07 0 0 0 64 64h320a64.07 64.07 0 0 0 64-64V192a64.07 64.07 0 0 0-64-64M368 320a32 32 0 1 1 32-32 32 32 0 0 1-32 32"/>
  <path d="M32 259.5V160c0-21.67 12-58 53.65-65.87C121 87.5 156 87.5 156 87.5s23 16 4 16-18.5 24.5 0 24.5 0 23.5 0 23.5L85.5 236Z"/>
</svg>`;

// Icon refresh của Ionicons cho nút Thử lại
const RETRY = `<svg width="18" height="18" aria-hidden="true" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512"><path d="M320 146s24.36-12-64-12a160 160 0 1 0 160 160" fill="none" stroke="#fff" stroke-linecap="round" stroke-miterlimit="10" stroke-width="32px"/><path d="m256 58 80 80-80 80" fill="none" stroke="#fff" stroke-linecap="round" stroke-linejoin="round" stroke-width="32px"/></svg>`;

// SRS 2.2: mở lại khi mất mạng thì báo và chặn các trang trong
export function showOfflineScreen(): void {
  const style = document.createElement('style');
  style.textContent = STYLE;
  document.head.appendChild(style);
  document.body.innerHTML = `
    <div class="offline">
      <div class="brand"><span class="logo">${LOGO}</span><span>Money<span class="jar">Jar</span></span></div>
      <main>
        <div class="card">
          <div class="art"><img src="images/3d/piggy-offline.webp" alt="" /></div>
          <h1>Bạn đang ngoại tuyến</h1>
          <p data-testid="offline-message">${MESSAGES.networkRequiredToOpen}</p>
          <button type="button" data-testid="offline-retry">${RETRY}Thử lại</button>
        </div>
      </main>
    </div>`;
  document.querySelector('.offline button')?.addEventListener('click', () => location.reload());
}
