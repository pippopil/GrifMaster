# ГрифМастер — Самоучитель электрогитары

Пошаговый самоучитель игры на электрогитаре для новичков с практическими заданиями, наглядными иллюстрациями, интерактивным грифом и встроенным тюнером струн.

## Автоматическая сборка Release APK после синхронизации с GitHub

После каждой синхронизации (push) в репозиторий GitHub Actions автоматически запускает workflow **Build & Release Android APK** (`.github/workflows/android-release.yml`):

1. Собирает веб-версию приложения и синхронизирует Android-проект Capacitor.
2. Добавляет разрешения микрофона для тюнера и подписывает релизный APK.
3. Публикует готовый файл `grifmaster-<версия>-release.apk` сразу в разделе **Releases** репозитория (а также сохраняет его в **Actions → Artifacts**).

При желании сборку также можно запустить вручную во вкладке **Actions → Build & Release Android APK → Run workflow** или создать релиз с конкретным тегом (`git tag v1.0.0 && git push origin v1.0.0`).

### Постоянная подпись релизов (опционально)

По умолчанию сборка подписывается автоматически, чтобы APK сразу устанавливался на Android-устройство. Чтобы новые версии устанавливались поверх старой без удаления данных, добавьте 4 секрета в **Settings → Secrets and variables → Actions**:

- `ANDROID_KEYSTORE_BASE64` — файл `.jks` / `.keystore` в Base64 (`base64 -w 0 release.keystore`)
- `ANDROID_KEYSTORE_PASSWORD` — пароль хранилища ключей
- `ANDROID_KEY_ALIAS` — имя ключа (alias)
- `ANDROID_KEY_PASSWORD` — пароль ключа

## Локальная сборка Android-проекта

```bash
npm install
npm run android:prepare
cd android && ./gradlew assembleRelease
```
