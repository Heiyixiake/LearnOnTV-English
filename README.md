# LearnOnTV (English Edition)

A learning and screen-time management app for TV, tablet, and phone — **the all-English edition of LearnOnTV**. It includes a TV app, a phone/tablet app, a Parent app, and a LAN parent control panel, with a redesigned first-run flow.

> This repository is **public** so that the fixed Release download links and `update.json` can be fetched anonymously (for example after scanning the QR code on the TV). See [LICENSE](./LICENSE) (personal, non-commercial family use only; contact the rights holder before redistributing or selling).

---

## 1. USB delivery flow (for recipients)

1. Copy `LearnOnTV-English-TV.apk` to a USB drive and hand it to the user.
2. Install the TV app from the USB drive and open it.
3. On **first launch** the **Welcome page** appears:
   - On the right: the **Parent app QR code** (points to this repository's fixed Release asset, `LearnOnTV-English-Parent.apk`);
   - On the left: **Set Up Permissions on This TV**, **Start Learning**, or **Exit to TV Home**.
4. Scan the QR code to install the Parent app → open it → follow the prompts to grant overlay / accessibility / notification access / usage access / background running / uninstall protection permissions on the TV over wireless ADB (press "Allow" on the TV remote when prompted).
5. Back on the TV, choose **Start Learning** and answer questions or study flashcards as usual.

---

## 2. APKs and fixed download links

GitHub Actions builds all three APKs on every push to `main` and publishes them to the fixed tag `en-build`:

| APK | Install on | Fixed link |
|---|---|---|
| `LearnOnTV-English-TV.apk` | Smart TV / TV box / projector (via USB) | `https://github.com/Heiyixiake/LearnOnTV-English/releases/download/en-build/LearnOnTV-English-TV.apk` |
| `LearnOnTV-English-Mobile.apk` | Android phone / tablet | `https://github.com/Heiyixiake/LearnOnTV-English/releases/download/en-build/LearnOnTV-English-Mobile.apk` |
| `LearnOnTV-English-Parent.apk` | Parent's Android phone (QR code on TV welcome page) | `https://github.com/Heiyixiake/LearnOnTV-English/releases/download/en-build/LearnOnTV-English-Parent.apk` |

- Package ids: `com.learnontv.en.tv`, `com.learnontv.en.mobile`, `com.learnontv.en.parent`. They can be installed side by side with the Chinese edition.
- The TV welcome QR code links to the fixed `LearnOnTV-English-Parent.apk` URL (see `AppLinks.kt`).
- In-app update checks read `update.json` from the `main` branch; all asset URLs point to the fixed release assets.
- Question banks live in a separate public repository: **https://github.com/Heiyixiake/LearnOnTV-English-banks** (14 banks, 280 questions, all tagged `en-US` for English read-aloud).

---

## 3. Repository layout

```
app/native/app        Android TV / phone-tablet app (Kotlin + WebView study pages in app/web)
app/native/parent     Parent app (only INTERNET + ACCESS_NETWORK_STATE; enables TV permissions over wireless ADB)
parent-ui             LAN parent control panel (React → builds into admin/)
app/web               Built-in study pages (strict ES5 for older Android 5/6 TV WebViews; English only)
shared/               Shared rich-text + math rendering helpers
data/seed.json        Built-in starter questions (English, 48 questions)
data/banks/           Sample question banks (English)
update.json           In-app update manifest
docs/                 Internal documentation (Chinese)
```

---

## 4. Local development and build

Requirements: JDK 17, Node.js 24, Gradle 8.14.3, Android SDK.

```bash
# 1. Build the parent panel (produces admin/, required by the Android build)
cd parent-ui
npm ci
npm test        # includes repo-guard / i18n-guard / ES5 checks
npm run build

# 2. Build the three debug APKs
cd ../app/native
gradle assembleTvDebug assembleMobileDebug :parent:assembleDebug --no-daemon
```

Outputs:
- `app/native/app/build/outputs/apk/tv/debug/app-tv-debug.apk`
- `app/native/app/build/outputs/apk/mobile/debug/app-mobile-debug.apk`
- `app/native/parent/build/outputs/apk/.../*.apk`

After a push to `main`, `.github/workflows/build-apk.yml` runs the same build and renames the APKs to `LearnOnTV-English-TV.apk / LearnOnTV-English-Mobile.apk / LearnOnTV-English-Parent.apk`, then publishes them to the `en-build` Release.

---

## 5. English edition highlights

- **English only**: all UI surfaces (TV, phone/tablet, Parent app, parent web panel) ship English only; `en` is the single locale and `en.json` is the source dictionary.
- **English read-aloud**: `SpeechReader` defaults to `en-US`; Edge TTS defaults to `en-US-JennyNeural`, Azure to `en-US-JennyNeural`, Aliyun to `ava`, and the system TTS probe/test uses `en-US`. Questions can override the language with their own `language` field; all bundled banks are tagged `en-US`.
- **International question banks**: Math (Grades 1–6), English Language Arts (Grades 3 & 5), Science (Grades 4 & 6), Social Studies (US History & Geography, World History & Geography), English Listening, and an open question-type sample — written for US/international curricula with English contexts (dollars and cents, miles and pounds, U.S. history and world geography).
- **Side-by-side installation**: package ids `com.learnontv.en.*` allow the English and Chinese editions to coexist on the same device.
- **Welcome flow & optional password**: same as the current Chinese build — welcome page with parent QR code, optional admin password created when entering Parent Settings.
- **Parent app**: focuses on enabling TV permissions over wireless ADB; no APK sideloading.
