import { MESSAGES } from '../messages';

// Lúc này Angular và Ionic chưa chạy nên dựng màn hình bằng HTML thường
const STYLE = `
  body { margin: 0; background: var(--mj-bg); color: var(--mj-text); font-family: 'Be Vietnam Pro', sans-serif; }
  .offline { display: flex; flex-direction: column; min-height: 100vh; padding: 24px; box-sizing: border-box; }
  .offline .brand { display: flex; align-items: center; gap: 12px; font-size: 18px; font-weight: 600; }
  .offline .logo { display: grid; place-items: center; width: 32px; height: 32px; border-radius: var(--mj-r-control); background: var(--mj-accent); }
  .offline main { display: flex; flex: 1; flex-direction: column; align-items: center; justify-content: center; text-align: center; }
  .offline img { width: 280px; max-width: 80vw; height: auto; mask-image: radial-gradient(closest-side, #000 70%, transparent); }
  .offline h1 { margin: 8px 0; font-size: 28px; font-weight: 500; line-height: 1.15; }
  .offline p { margin: 0 0 24px; color: var(--mj-text-2); font-size: 16px; text-wrap: balance; }
  .offline button { width: 240px; max-width: 100%; height: 44px; border: 0; border-radius: var(--mj-r-control); background: var(--mj-accent);
    color: #fff; font: inherit; font-size: 15px; font-weight: 500; cursor: pointer; }
  @media (max-width: 599px) {
    .offline { padding: 16px; }
    .offline h1 { font-size: 24px; }
    .offline p { font-size: 14px; }
    .offline img { width: 240px; }
  }
`;

// Icon wallet của Ionicons
const LOGO = `<svg width="20" height="20" viewBox="0 0 512 512" fill="#fff" aria-hidden="true">
  <path d="M95.5 104h320a88 88 0 0 1 11.18.71 66 66 0 0 0-77.51-55.56L86 94.08h-.3a66 66 0 0 0-41.07 26.13A87.57 87.57 0 0 1 95.5 104M415.5 128h-320a64.07 64.07 0 0 0-64 64v192a64.07 64.07 0 0 0 64 64h320a64.07 64.07 0 0 0 64-64V192a64.07 64.07 0 0 0-64-64M368 320a32 32 0 1 1 32-32 32 32 0 0 1-32 32"/>
  <path d="M32 259.5V160c0-21.67 12-58 53.65-65.87C121 87.5 156 87.5 156 87.5s23 16 4 16-18.5 24.5 0 24.5 0 23.5 0 23.5L85.5 236Z"/>
</svg>`;

// SRS 2.2: mở lại khi mất mạng thì báo và chặn các trang trong
export function showOfflineScreen(): void {
  const style = document.createElement('style');
  style.textContent = STYLE;
  document.head.appendChild(style);
  document.body.innerHTML = `
    <div class="offline">
      <div class="brand"><span class="logo">${LOGO}</span>MoneyJar</div>
      <main>
        <img src="images/offline-piggy.webp" alt="" width="560" height="560" />
        <h1>Bạn đang ngoại tuyến</h1>
        <p data-testid="offline-message">${MESSAGES.networkRequiredToOpen}</p>
        <button type="button" data-testid="offline-retry">Thử lại</button>
      </main>
    </div>`;
  document.querySelector('.offline button')?.addEventListener('click', () => location.reload());
}
