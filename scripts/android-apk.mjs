// Build a debug APK: android/app/build/outputs/apk/debug/app-debug.apk
// Run `npm run android:sync` first (the npm script `android:apk` does both).
// Uses JAVA_HOME if set, otherwise the JDK bundled with Android Studio when it can be found.

import { spawnSync } from 'node:child_process';
import { existsSync } from 'node:fs';
import { homedir } from 'node:os';
import { join, resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const androidDir = join(root, 'android');
const win = process.platform === 'win32';
const env = { ...process.env };

if (!env.JAVA_HOME) {
  const candidates = win
    ? [join(env.ProgramFiles ?? 'C:\\Program Files', 'Android', 'Android Studio', 'jbr')]
    : process.platform === 'darwin'
      ? ['/Applications/Android Studio.app/Contents/jbr/Contents/Home']
      : [join(homedir(), 'android-studio', 'jbr'), '/opt/android-studio/jbr', '/snap/android-studio/current/jbr'];
  const jbr = candidates.find((p) => existsSync(p));
  if (jbr) {
    env.JAVA_HOME = jbr;
    console.log(`Using Android Studio's JDK: ${jbr}`);
  }
}

if (!env.ANDROID_HOME && !env.ANDROID_SDK_ROOT && !existsSync(join(androidDir, 'local.properties'))) {
  const sdk = win
    ? join(env.LOCALAPPDATA ?? '', 'Android', 'Sdk')
    : process.platform === 'darwin'
      ? join(homedir(), 'Library', 'Android', 'sdk')
      : join(homedir(), 'Android', 'Sdk');
  if (existsSync(sdk)) env.ANDROID_HOME = sdk;
}

const gradlew = join(androidDir, win ? 'gradlew.bat' : 'gradlew');
const r = spawnSync(gradlew, ['assembleDebug'], { cwd: androidDir, env, stdio: 'inherit', shell: win });
if (r.status === 0) console.log(`\nAPK: ${join(androidDir, 'app', 'build', 'outputs', 'apk', 'debug', 'app-debug.apk')}`);
process.exit(r.status ?? 1);
