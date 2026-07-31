import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.baitalgory.app',
  appName: 'bait-algory',
  webDir: 'www',
  server: {
    url: 'https://bait-algory.vercel.app',
    cleartext: false
  }
};

export default config;