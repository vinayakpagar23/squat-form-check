export type TPlatform = 'android' | 'ios' | 'other';

// Only used to pick which install instructions to show, never to change what the app does.
export const detectPlatform = (userAgent: string = navigator.userAgent): TPlatform => {
  if (/android/i.test(userAgent)) return 'android';
  // iPads report a Mac user agent, but a Mac has no touch screen.
  if (/iphone|ipad|ipod/i.test(userAgent)) return 'ios';
  if (/macintosh/i.test(userAgent) && navigator.maxTouchPoints > 1) return 'ios';
  return 'other';
};

// True when opened from the home screen or the Android app rather than a browser tab.
export const isInstalled = (): boolean =>
  window.matchMedia('(display-mode: standalone)').matches ||
  (navigator as Navigator & { standalone?: boolean }).standalone === true;

// Served from the site itself, so the link survives the repo going private.
export const ANDROID_APP_URL = '/squat-form-check.apk';
