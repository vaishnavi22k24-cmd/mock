# apk/

Signed release APKs for **PortfolioPilot** are copied here after a build. Generated artifacts — do not edit by hand.

## Current deliverable

- **File:** `PortfolioPilot.apk` (in this `apk/` folder — **not** a nested `PortfolioPilot/apk/` folder)
- **Build timestamp:** 2026-12-29 20:29:49 IST (post-audit rebuild; `assembleRelease` + `lintVitalRelease` both `BUILD SUCCESSFUL`)
- **Size:** `54,351,578` bytes (`51.83 MiB`)
- **SHA-256:** `cd1b8ef8127bba4cb73f3735ef3a2c40e31233c17bfc8cf18e7cfe097cc125fb`
- **Application ID:** `com.portfoliopilot.app` (label `PortfolioPilot`)
- **Version:** `1.0.0` (`versionCode 1`), `minSdk 24`, `targetSdk 35`, `compileSdk 35`
- **Type:** Universal release APK — `aapt` native-code `arm64-v8a`, `armeabi-v7a`, `x86`, `x86_64` (plus `armeabi` `libconceal.so`), each primary ABI carrying all 11 native `.so` libraries including `libhermes.so` and `librnscreens.so`. React Native `0.76.9` (Hermes bytecode bundle, Paper architecture).
- **Signing:** Verified with `apksigner verify --verbose --print-certs` — **APK Signature Scheme v2 verified** (1 signer), signer certificate DN `CN=PortfolioPilot, OU=Mobile Development, O=PortfolioPilot, L=Bengaluru, ST=Karnataka, C=IN`, certificate SHA-256 `6c6fe4a7181c5cf863cdaf1d8a27ccc3f79259777fc2e80ee636a2d446cb18bb`, matching `portfoliopilot-upload.keystore` (alias `portfoliopilot`) — **not** the Android debug keystore.
- **Bundled icon fonts:** All 19 `.ttf` font files covering every `react-native-vector-icons` icon family (including `Ionicons.ttf`) are packaged under `assets/fonts/`, and `assets/index.android.bundle` is Hermes bytecode.
- **Default backend URL baked into `app.json`:** `http://192.168.120.72:5000/api` (can be changed at runtime inside the app — see below).
- **On-device test status:** Not installed or run on a physical phone or emulator here because no device was connected (`adb devices -l` empty) and no emulator/system image is installed in `D:\Android\Sdk`.

## How this APK is built and copied

The app is a React Native Android project in `../mobile` (not Flutter). A full JavaScript/TypeScript and backend guide is in the root [`../README.md`](../README.md).

```powershell
$env:PATH = "D:\dev-tools\node22;D:\dev-tools\jdk-17\bin;$env:PATH"
$env:JAVA_HOME = "D:\dev-tools\jdk-17"
$env:ANDROID_HOME = "D:\Android\Sdk"
Remove-Item Env:JAVA_TOOL_OPTIONS -ErrorAction SilentlyContinue  # prevents false Prefab CXX1210 errors

# Build public portfolio web bundle served by Express (already built in portfolio-web/dist)
cd ..\portfolio-web
npm run build

# Build signed universal release APK (reuses existing keystore — never regenerate it)
cd ..\mobile\android
.\gradlew.bat assembleRelease --no-daemon

# Copy to the root-level apk/ folder
Copy-Item .\app\build\outputs\apk\release\app-release.apk ..\..\apk\PortfolioPilot.apk -Force
```

### Signing configuration (reuse — never overwrite)

- Keystore: `mobile/android/app/portfoliopilot-upload.keystore`
- Properties: `mobile/android/keystore.properties` (see `keystore.properties.example`; resolved `storeFile` is relative to `mobile/android/app/`)
- Off-git backup (do not delete): `D:\dev-tools\keystore-backup\` (`portfoliopilot-upload.keystore`, `keystore.properties`, `SIGNING_CREDENTIALS_BACKUP.txt`)
- `.gitignore` ignores `keystore.properties` and `*.keystore` so signing secrets are never committed. Always rebuild with the **same** keystore so Android allows `adb install -r` updates.

### Verify signature and package

```powershell
& "D:\Android\Sdk\build-tools\35.0.0\apksigner.bat" verify --verbose --print-certs .\PortfolioPilot.apk
& "D:\Android\Sdk\build-tools\35.0.0\aapt.exe" dump badging .\PortfolioPilot.apk
```

## Installing and connecting to the backend

1. Start MongoDB (local service on `127.0.0.1:27017` or set an Atlas `MONGO_URI` in `backend/.env`) and start the API server:
   ```powershell
   cd ..\backend
   npm start
   ```
   Express listens on `0.0.0.0:5000` and serves both `/api/*` and public portfolio pages at `/portfolio/<slug>` (built from `../portfolio-web/dist`).

2. Connect an Android phone via USB with USB Debugging enabled, then install:
   ```powershell
   & "D:\Android\Sdk\platform-tools\adb.exe" devices -l
   & "D:\Android\Sdk\platform-tools\adb.exe" install -r .\PortfolioPilot.apk
   ```

3. Make sure the phone can reach the API. Open **Profile -> Server Settings** in the app (also reachable from the auth/network error screens), choose a preset, tap **Test Connection**, and **Save & Apply**:
   - **Wi-Fi LAN (Physical Device)** — `http://192.168.120.72:5000/api` (same Wi-Fi as the PC; update to your PC's current LAN IPv4 if it changed; allow TCP 5000 in Windows Firewall).
   - **Android Emulator** — `http://10.0.2.2:5000/api`.
   - **Localhost (ADB Reverse)** — `http://127.0.0.1:5000/api` after running:
     ```powershell
     & "D:\Android\Sdk\platform-tools\adb.exe" reverse tcp:5000 tcp:5000
     ```

## Honest external-service fallbacks in this build

`backend/.env` on this machine does not contain Cloudinary or AI API credentials and uses local MongoDB instead of MongoDB Atlas:

- **Uploads** return HTTP 503; the app shows a clear message, previews the picked image locally, and offers Retry or manual `https://` image URL input.
- **AI Assist** returns HTTP 200 with built-in offline/template suggestions (`fallback: true`) instead of LLM output.
- **Forgot Password** stores a hashed reset token in MongoDB and logs it to the backend console; in non-production `NODE_ENV` the API also returns `resetToken` so the app can display it and pre-fill Reset Password. SMTP email sending is not integrated.
