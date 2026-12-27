import { bootstrapApplication } from '@angular/platform-browser';
import { appConfig } from './app/app.config';
import { App } from './app/app';
import { showOfflineScreen } from './app/core/network/offline-screen';
import { environment } from './environments/environment';

// SRS 2.2: mở lại khi mất mạng thì báo và chặn các trang trong
if (navigator.onLine) {
  bootstrapApplication(App, appConfig).catch((err) => console.error(err));
} else {
  showOfflineScreen();
}

// Service worker chỉ dùng cho bản build thật
if (!environment.useEmulators && 'serviceWorker' in navigator) {
  navigator.serviceWorker.register('sw.js').catch((err) => console.error(err));
}
