import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'qc.pin.ionic',
  appName: 'QcTablet',
  webDir: 'www',
  loggingBehavior: 'production',   //'none' | 'debug' | 'production'
  plugins: {
    CapacitorHttp: {
      enabled: true,
    },
  },
};

export default config;

//loggingBehavior:  //'none' | 'debug' | 'production'
