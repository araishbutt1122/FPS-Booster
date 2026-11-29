import { Capacitor } from '@capacitor/core';
import { openNativePlatformStore } from './gamingEngine.ts';

export type StorePlatformKey = 'android' | 'ios' | 'windows';

export interface StorePlatformConfig {
  key: StorePlatformKey;
  appName: string;
  packageId: string;
  platformLabel: string;
  storeName: string;
  storeUri: string;
  shareStoreLink: string;
  paymentMethod: string;
  paymentBadge: string;
  accentClass: string;
}

export const APP_VERSION = 'v3.2.0';

export const STORE_PLATFORM_CONFIGS: Record<StorePlatformKey, StorePlatformConfig> = {
  android: {
    key: 'android',
    appName: 'Booster Pro',
    packageId: 'com.boosterpro',
    platformLabel: 'Android',
    storeName: 'Google Play Store',
    storeUri: 'market://details?id=com.boosterpro',
    shareStoreLink: 'https://play.google.com/store/apps/details?id=com.boosterpro',
    paymentMethod: 'Google Pay',
    paymentBadge: 'Play Store · Google Pay',
    accentClass: 'text-emerald-300 border-emerald-500/50 bg-emerald-950/60',
  },
  ios: {
    key: 'ios',
    appName: 'Booster Pro',
    packageId: 'com.boosterpro',
    platformLabel: 'iPhone / iPad',
    storeName: 'Apple App Store',
    storeUri: 'itms-apps://apps.apple.com/search?term=Booster+Pro',
    shareStoreLink: 'https://apps.apple.com/search?term=Booster+Pro',
    paymentMethod: 'Apple Pay',
    paymentBadge: 'App Store · Apple Pay',
    accentClass: 'text-cyan-300 border-cyan-500/50 bg-cyan-950/60',
  },
  windows: {
    key: 'windows',
    appName: 'Booster Pro',
    packageId: 'BoosterPro.WindowsApp',
    platformLabel: 'Windows PC',
    storeName: 'Microsoft Store',
    storeUri: 'ms-windows-store://search/?query=Booster+Pro',
    shareStoreLink: 'https://apps.microsoft.com/search?query=Booster+Pro',
    paymentMethod: 'Microsoft Pay',
    paymentBadge: 'Microsoft Store · Microsoft Pay',
    accentClass: 'text-blue-300 border-blue-500/50 bg-blue-950/60',
  },
};

export function detectDeviceStorePlatform(): StorePlatformKey {
  try {
    const capPlatform = Capacitor.getPlatform();
    if (capPlatform === 'android') return 'android';
    if (capPlatform === 'ios') return 'ios';
  } catch {
    // Web runtime check below
  }

  if (typeof navigator !== 'undefined') {
    const ua = (navigator.userAgent || '').toLowerCase();
    const plat = (navigator.platform || '').toLowerCase();
    if (/iphone|ipad|ipod/.test(ua) || (plat.includes('mac') && 'ontouchend' in document)) {
      return 'ios';
    }
    if (/android/.test(ua)) {
      return 'android';
    }
    if (/windows|win32|win64/.test(ua) || /win/.test(plat)) {
      return 'windows';
    }
  }

  return 'android';
}

export function getActiveStoreConfig(): StorePlatformConfig {
  return STORE_PLATFORM_CONFIGS[detectDeviceStorePlatform()];
}

export function parseSemverTuple(ver: string | undefined): [number, number, number] {
  const cleaned = String(ver || '')
    .replace(/^v/i, '')
    .trim();
  const parts = cleaned.split('.').map((p) => parseInt(p, 10) || 0);
  return [parts[0] || 0, parts[1] || 0, parts[2] || 0];
}

export function isNewerVersion(remoteVer: string | undefined, currentVer: string = APP_VERSION): boolean {
  const [rMaj, rMin, rPat] = parseSemverTuple(remoteVer);
  const [cMaj, cMin, cPat] = parseSemverTuple(currentVer);
  if (rMaj !== cMaj) return rMaj > cMaj;
  if (rMin !== cMin) return rMin > cMin;
  return rPat > cPat;
}

function triggerInAppUriNavigation(uri: string): boolean {
  if (typeof document === 'undefined') return false;
  try {
    const anchor = document.createElement('a');
    anchor.href = uri;
    anchor.rel = 'noopener noreferrer';
    anchor.style.display = 'none';
    document.body.appendChild(anchor);
    anchor.click();
    document.body.removeChild(anchor);
    return true;
  } catch {
    return false;
  }
}

export async function openPlatformStoreUri(
  platformKey: StorePlatformKey = detectDeviceStorePlatform()
): Promise<{ opened: boolean; storeName: string; uri: string }> {
  const cfg = STORE_PLATFORM_CONFIGS[platformKey];
  if (platformKey === 'android') {
    const nativeOpened = await openNativePlatformStore(cfg.storeUri, cfg.shareStoreLink);
    if (nativeOpened) {
      return { opened: true, storeName: cfg.storeName, uri: cfg.storeUri };
    }
  }
  const navigated = triggerInAppUriNavigation(cfg.storeUri) || triggerInAppUriNavigation(cfg.shareStoreLink);
  return { opened: navigated, storeName: cfg.storeName, uri: cfg.storeUri };
}

export async function shareStoreInviteLink(
  targetPlatform: StorePlatformKey = detectDeviceStorePlatform()
): Promise<{
  ok: boolean;
  method: 'native_share' | 'clipboard';
  link: string;
  storeName: string;
  platformLabel: string;
}> {
  const cfg = STORE_PLATFORM_CONFIGS[targetPlatform];
  const shareTitle = `${cfg.appName} — ${cfg.platformLabel}`;
  const shareText = `Download ${cfg.appName} (${cfg.packageId}) on ${cfg.storeName}: ${cfg.shareStoreLink}`;

  if (typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
    try {
      await navigator.share({
        title: shareTitle,
        text: shareText,
        url: cfg.shareStoreLink,
      });
      return {
        ok: true,
        method: 'native_share',
        link: cfg.shareStoreLink,
        storeName: cfg.storeName,
        platformLabel: cfg.platformLabel,
      };
    } catch {
      // Fall back cleanly to clipboard if share sheet dismissed or unsupported
    }
  }

  try {
    if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(cfg.shareStoreLink);
    }
  } catch {
    // Non-fatal fallback
  }

  return {
    ok: true,
    method: 'clipboard',
    link: cfg.shareStoreLink,
    storeName: cfg.storeName,
    platformLabel: cfg.platformLabel,
  };
}
