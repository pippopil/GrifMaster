export const REQUIRED_PERMISSIONS = [
  'android.permission.RECORD_AUDIO',
  'android.permission.MODIFY_AUDIO_SETTINGS',
];

/**
 * Ensures required Android permissions (microphone for the guitar tuner)
 * are declared in AndroidManifest.xml without duplicating existing entries.
 */
export function patchAndroidManifest(manifestXml) {
  let updated = manifestXml;

  for (const permission of REQUIRED_PERMISSIONS) {
    if (!updated.includes(permission)) {
      const tag = `    <uses-permission android:name="${permission}" />`;
      if (updated.includes('<uses-permission')) {
        updated = updated.replace(
          /(\s*<uses-permission[^>]*\/>)/,
          `$1\n${tag}`
        );
      } else {
        updated = updated.replace(
          /<application\b/,
          `${tag}\n\n    <application`
        );
      }
    }
  }

  return updated;
}

/**
 * Converts a semantic version string (e.g. "v1.2.3" or "1.2.3") into a
 * normalized versionName ("1.2.3") and monotonically increasing integer versionCode.
 */
export function parseAppVersion(rawVersion, fallbackCode = 1) {
  const cleaned = String(rawVersion || '1.0.0').trim().replace(/^v/i, '');
  const match = cleaned.match(/^(\d+)\.(\d+)\.(\d+)/);
  if (!match) {
    return {
      versionName: cleaned || '1.0.0',
      versionCode: Math.max(1, Number(fallbackCode) || 1),
    };
  }
  const major = Number(match[1]);
  const minor = Number(match[2]);
  const patch = Number(match[3]);
  const computedCode = major * 10000 + minor * 100 + patch;
  return {
    versionName: `${major}.${minor}.${patch}`,
    versionCode: Math.max(1, computedCode),
  };
}

/**
 * Injects versionCode, versionName, and environment-driven release signingConfigs
 * into android/app/build.gradle idempotently.
 */
export function patchAppBuildGradle(gradleContent, options = {}) {
  let updated = gradleContent;

  if (options.versionCode !== undefined) {
    updated = updated.replace(
      /versionCode\s+\d+/,
      `versionCode ${options.versionCode}`
    );
  }

  if (options.versionName) {
    updated = updated.replace(
      /versionName\s+"[^"]*"/,
      `versionName "${options.versionName}"`
    );
  }

  // First inject signingConfig inside buildTypes { release { ... } }
  // so it never collides with signingConfigs { release { ... } }.
  if (!updated.includes('signingConfig signingConfigs.release')) {
    updated = updated.replace(
      /(buildTypes\s*\{\s*release\s*\{)/,
      `$1\n            if (System.getenv("ANDROID_KEYSTORE_PATH")) {\n                signingConfig signingConfigs.release\n            }`
    );
  }

  if (!updated.includes('signingConfigs {')) {
    const signingBlock = `    signingConfigs {
        release {
            def ksPath = System.getenv("ANDROID_KEYSTORE_PATH")
            if (ksPath != null && !ksPath.isEmpty()) {
                storeFile file(ksPath)
                storePassword System.getenv("ANDROID_KEYSTORE_PASSWORD")
                keyAlias System.getenv("ANDROID_KEY_ALIAS")
                keyPassword System.getenv("ANDROID_KEY_PASSWORD")
            }
        }
    }

    buildTypes {`;

    updated = updated.replace(/^\s*buildTypes\s*\{/m, signingBlock);
  }

  return updated;
}
