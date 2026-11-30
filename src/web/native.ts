// Bits that only apply when the web app runs inside the Android app (Capacitor).
// In a normal browser `isNative` is false and none of the plugins are called.

import { Capacitor } from '@capacitor/core';
import { App } from '@capacitor/app';
import { Directory, Filesystem } from '@capacitor/filesystem';
import { Share } from '@capacitor/share';

export const isNative = Capacitor.isNativePlatform();

function blobToBase64(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const r = new FileReader();
    r.onload = () => resolve(String(r.result).replace(/^data:[^,]*,/, ''));
    r.onerror = () => reject(r.error);
    r.readAsDataURL(blob);
  });
}

/**
 * Android WebViews ignore <a download>, so exports are written to the app's cache
 * and handed to the system share sheet (Save to Files, Drive, email, …).
 */
export async function shareFile(name: string, blob: Blob): Promise<void> {
  const { uri } = await Filesystem.writeFile({
    path: `exports/${name}`,
    data: await blobToBase64(blob),
    directory: Directory.Cache,
    recursive: true,
  });
  try {
    await Share.share({ title: name, files: [uri], dialogTitle: `Save or send ${name}` });
  } catch (e) {
    // Closing the share sheet is not an error.
    if (!/cancel/i.test((e as Error).message ?? '')) throw e;
  }
}

/**
 * Android back button: `handle` returns true when it closed something (a menu, another tab).
 * Otherwise the app goes to the background, as Android users expect.
 */
export function onBackButton(handle: () => boolean): void {
  if (!isNative) return;
  void App.addListener('backButton', () => {
    if (!handle()) void App.minimizeApp();
  });
}
