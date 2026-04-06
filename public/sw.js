const CACHE_NAME = 'dawai-pwa-v2';
const APP_SHELL = ['/', '/cabinet', '/prescriptions', '/reminders', '/safety', '/settings', '/about', '/manifest.json', '/icon.svg'];

self.addEventListener('install', (event) => {
  event.waitUntil(
