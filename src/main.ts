import { bootstrapApplication } from '@angular/platform-browser';
import { appConfig } from './app/app.config';
import { App } from './app/app';
import { MESSAGES } from './app/core/messages';
import { environment } from './environments/environment';

// SRS 2.2: mở lại khi mất mạng thì báo và chặn các trang trong
if (navigator.onLine) {
  bootstrapApplication(App, appConfig).catch((err) => console.error(err));
} else {
  document.body.textContent = MESSAGES.networkRequiredToOpen;
}

// Service worker chỉ dùng cho bản build thật
if (!environment.useEmulators && 'serviceWorker' in navigator) {
  navigator.serviceWorker.register('sw.js').catch((err) => console.error(err));
}
