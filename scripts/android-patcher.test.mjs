import test from 'node:test';
import assert from 'node:assert/strict';
import {
  parseAppVersion,
  patchAndroidManifest,
  patchAppBuildGradle,
} from './android-patcher.mjs';

const CAPACITOR_9_MANIFEST = `<?xml version="1.0" encoding="utf-8"?>
<manifest xmlns:android="http://schemas.android.com/apk/res/android">
    <application android:label="@string/app_name">
    </application>
    <!-- Permissions -->
    <uses-permission android:name="android.permission.INTERNET" />
</manifest>
`;

const CAPACITOR_9_GRADLE = `android {
    namespace = "com.getcapacitor.myapp"
    compileSdk = rootProject.ext.compileSdkVersion
    defaultConfig {
        applicationId "ru.grifmaster.app"
        minSdkVersion rootProject.ext.minSdkVersion
        versionCode 1
        versionName "1.0"
    }
    buildTypes {
        release {
            minifyEnabled true
            proguardFiles getDefaultProguardFile('proguard-android-optimize.txt'), 'proguard-rules.pro'
        }
    }
}
`;

test('patchAndroidManifest adds microphone permissions idempotently', () => {
  const once = patchAndroidManifest(CAPACITOR_9_MANIFEST);
  assert.match(once, /android\.permission\.RECORD_AUDIO/);
  assert.match(once, /android\.permission\.MODIFY_AUDIO_SETTINGS/);

  const twice = patchAndroidManifest(once);
  assert.equal(twice, once);
});

test('parseAppVersion parses tags and semver into versionName and versionCode', () => {
  assert.deepEqual(parseAppVersion('v1.2.3'), { versionName: '1.2.3', versionCode: 10203 });
  assert.deepEqual(parseAppVersion('2.0.5'), { versionName: '2.0.5', versionCode: 20005 });
});

test('patchAppBuildGradle injects signingConfig inside buildTypes.release (not signingConfigs.release)', () => {
  const once = patchAppBuildGradle(CAPACITOR_9_GRADLE, {
    versionCode: 10203,
    versionName: '1.2.3',
  });
  assert.match(once, /versionCode 10203/);
  assert.match(once, /versionName "1\.2\.3"/);
  assert.match(once, /signingConfigs \{/);

  const buildTypesIdx = once.indexOf('buildTypes {');
  const signingConfigAssignIdx = once.indexOf('signingConfig signingConfigs.release');
  assert.ok(buildTypesIdx > 0, 'Expected buildTypes block');
  assert.ok(
    signingConfigAssignIdx > buildTypesIdx,
    'signingConfig signingConfigs.release MUST be inside buildTypes.release, after buildTypes {'
  );

  const twice = patchAppBuildGradle(once, {
    versionCode: 10203,
    versionName: '1.2.3',
  });
  assert.equal(twice, once);
});
