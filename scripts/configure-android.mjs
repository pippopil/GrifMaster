import fs from 'node:fs';
import path from 'node:path';
import {
  parseAppVersion,
  patchAndroidManifest,
  patchAppBuildGradle,
} from './android-patcher.mjs';

const rootDir = process.cwd();
const manifestPath = path.resolve(rootDir, 'android/app/src/main/AndroidManifest.xml');
const buildGradlePath = path.resolve(rootDir, 'android/app/build.gradle');
const packageJsonPath = path.resolve(rootDir, 'package.json');

if (!fs.existsSync(manifestPath) || !fs.existsSync(buildGradlePath)) {
  console.error(
    'Android project not found. Run "npx cap add android" before running configure-android.mjs.'
  );
  process.exit(1);
}

const pkg = JSON.parse(fs.readFileSync(packageJsonPath, 'utf8'));
const rawVersion = process.env.APP_VERSION || pkg.version || '1.0.0';
const parsedVersion = parseAppVersion(rawVersion, process.env.ANDROID_VERSION_CODE || 1);
const versionCode = process.env.ANDROID_VERSION_CODE
  ? Number(process.env.ANDROID_VERSION_CODE)
  : parsedVersion.versionCode;

const manifestXml = fs.readFileSync(manifestPath, 'utf8');
const patchedManifest = patchAndroidManifest(manifestXml);
fs.writeFileSync(manifestPath, patchedManifest, 'utf8');

const buildGradle = fs.readFileSync(buildGradlePath, 'utf8');
const patchedGradle = patchAppBuildGradle(buildGradle, {
  versionCode,
  versionName: parsedVersion.versionName,
});
fs.writeFileSync(buildGradlePath, patchedGradle, 'utf8');

console.log(
  `Configured Android project: versionName=${parsedVersion.versionName}, versionCode=${versionCode}`
);
