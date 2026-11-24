import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'app.lovable.visualdrive',
  appName: 'Visual Drive',
  webDir: 'dist',
  server: {
    url: 'https://301ee8f0-f667-4e3b-849e-14b0faef33f9.lovableproject.com?forceHideBadge=true',
    cleartext: true
  }
};

export default config;
