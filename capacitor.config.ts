import type { CapacitorConfig } from '@capacitor/cli';

/** Обёртка для Android: веб-игра из dist/ работает внутри WebView без интернета. */
const config: CapacitorConfig = {
  appId: 'com.customcast.game',
  appName: 'Кастом Каст',
  webDir: 'dist',
  loggingBehavior: 'none',
};

export default config;
