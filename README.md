# Common-Template

## PortfolioPilot — Full-Stack Mobile Portfolio Builder

PortfolioPilot is a complete full-stack mobile application that lets users build, customize, preview, and publish personal portfolio websites from a phone.

- **Mobile:** React Native `0.76.9` + TypeScript (Paper architecture, Hermes engine, Android SDK 35 / minSdk 24)
- **Backend:** Node.js + Express 4 (CommonJS) + Mongoose 8 + MongoDB, JWT auth + bcrypt password hashing
- **Public Web Renderer:** React 18 + Vite + React Router v6 (`portfolio-web/`), built to `dist/` and served directly by Express
- **Release package:** `com.portfoliopilot.app`, `versionName 1.0.0`, `versionCode 1`, universal APK signed with a dedicated release keystore

---

### 1. Project Structure

```text
Common-Template/
├── backend/                 # Express API, MongoDB models, AI/upload services, integration tests
│   ├── src/server.js        # Entry point: DB connect -> template seed -> listen on 0.0.0.0:5000
│   ├── src/app.js           # Middleware (helmet, CORS, rate limits), routes, static hosting
│   ├── src/tests/integration.test.js  # 29-test live integration suite
│   └── .env                 # Local secrets/config (gitignored, never committed)
├── mobile/                  # React Native Android app
│   ├── App.tsx              # Root providers, RootStack (14 routes), AuthStack, Bottom Tabs
│   ├── app.json             # { name: "PortfolioPilot", apiBaseUrl: "http://192.168.120.72:5000/api" }
│   ├── src/
│   │   ├── screens/         # Auth, 4 tabs, 9-step wizard, customization, detail, analytics, server settings, viewers
│   │   ├── components/      # UI kit, wizard steps & item modals, AIAssistModal, ImageUploader, LivePreviewWebView
│   │   ├── context/         # AuthContext, ToastContext
│   │   ├── services/        # Axios api client + auth/user/portfolio/ai/upload/template services
│   │   └── utils/           # Storage (Keychain + AsyncStorage), validation, draft helpers, URL builders
│   └── android/
│       ├── keystore.properties        # Release signing config (gitignored)
│       ├── keystore.properties.example
│       └── app/portfoliopilot-upload.keystore  # Release keystore (gitignored — backed up outside git)
├── portfolio-web/           # 8 reusable portfolio template components + public/preview pages
│   └── dist/                # Production build served by Express
├── apk/                     # Deliverable APK location: apk/PortfolioPilot.apk
└── README.md
```

---

### 2. Prerequisites & Toolchain

This project was built and verified on Windows with:

| Tool | Path / Version Used |
| --- | --- |
| Node.js | `D:\dev-tools\node22` (v22.24.0) — prepend to `PATH` |
| JDK | `D:\dev-tools\jdk-17` (JDK 17) — set `JAVA_HOME` |
| Android SDK | `D:\Android\Sdk` — platforms 34/35, build-tools 35.0.0, NDK `27.1.12297006` |
| MongoDB | Local MongoDB 8.2 service on `127.0.0.1:27017` (or MongoDB Atlas URI) |

```powershell
$env:PATH = "D:\dev-tools\node22;$env:PATH"
$env:JAVA_HOME = "D:\dev-tools\jdk-17"
$env:ANDROID_HOME = "D:\Android\Sdk"
```

> **Note on IPv6:** On networks where IPv6 routes time out, Java/Gradle may hang on `services.gradle.org` or Maven Central. Pre-download Gradle into `%USERPROFILE%\.gradle\wrapper\dists\...` with `curl.exe -4` if the wrapper download times out, and keep `-Djava.net.preferIPv4Stack=true` in `org.gradle.jvmargs` (`mobile/android/gradle.properties`). **Do not set `JAVA_TOOL_OPTIONS`**: Java prints `Picked up JAVA_TOOL_OPTIONS...` to stderr in every child JVM (including Prefab CLI), which triggers a false `[CXX1210] No compatible library found` error in AGP 8.6's Prefab stderr parser.

---

### 3. Backend Setup & Running

1. Install dependencies:
   ```powershell
   cd D:\mockrecord\mock\Common-Template\backend
   npm install
   ```
2. Configure `backend/.env` (copy from `.env.example`). **This workspace currently uses local MongoDB:**
   ```env
   PORT=5000
   NODE_ENV=development
   MONGO_URI=mongodb://127.0.0.1:27017/portfoliopilot
   JWT_SECRET=<long random secret>
   JWT_EXPIRES_IN=7d
   ```
   To use **MongoDB Atlas**, replace `MONGO_URI` with your `mongodb+srv://...` connection string.
3. Build the public web renderer so Express can serve portfolio pages and live previews:
   ```powershell
   cd ..\portfolio-web
   npm install
   npm run build
   ```
4. Start the API server (binds `0.0.0.0:5000`, seeds 8 templates into MongoDB on startup):
   ```powershell
   cd ..\backend
   npm start          # or: npm run dev (node --watch)
   ```
5. Verify health:
   - `GET http://127.0.0.1:5000/api/health` -> `dbStatus: "connected"` plus `services.cloudinary` and `services.aiKeyConfigured` booleans.

Run the backend integration suite against the running server (defaults to `http://127.0.0.1:5000`):
```powershell
cd D:\mockrecord\mock\Common-Template\backend
npm test
# Or target a different host/port:
$env:BASE_URL="http://192.168.120.72:5000"; npm test
```

---

### 4. Connecting the Mobile App to the Backend

The app's default API URL is `app.json` -> `apiBaseUrl` (`http://192.168.120.72:5000/api`). It is **configurable at runtime inside the app** without rebuilding:

- **Profile -> Server Settings** (or from Login / network error banners) lets you pick a preset or enter any custom URL and tap **Test Connection** (calls `<origin>/api/health`) before saving. The chosen URL is persisted in AsyncStorage.
- Presets provided in `mobile/src/services/api.ts`:
  | Scenario | URL to use |
  | --- | --- |
  | Physical phone on same Wi-Fi as PC | `http://192.168.120.72:5000/api` (use your PC's current LAN IPv4) |
  | Android Emulator | `http://10.0.2.2:5000/api` |
  | ADB reverse port forwarding | `http://127.0.0.1:5000/api` after `adb reverse tcp:5000 tcp:5000` |

Ensure Windows Firewall allows inbound TCP port `5000` for private networks. Cleartext HTTP is permitted by `android:networkSecurityConfig` (`mobile/android/app/src/main/res/xml/network_security_config.xml`) for local/LAN development; use HTTPS for production deployment.

Public share links (`publicUrl`) are generated from the incoming request's `Host` header unless `PUBLIC_PORTFOLIO_BASE_URL` is set to a non-`localhost` URL. So publishing through `http://192.168.120.72:5000/api` yields `http://192.168.120.72:5000/portfolio/<slug>`, reachable by any device/browser on the network **without logging in**.

---

### 5. External Services & Honest Fallback Behavior

No API keys are ever embedded in the mobile app; all third-party calls happen on the backend.

| Service | Configured in `backend/.env`? | Behavior when configured | Behavior in this build (not configured) |
| --- | --- | --- | --- |
| **MongoDB** | Local MongoDB used (`127.0.0.1:27017`) | Atlas works by setting `MONGO_URI` to `mongodb+srv://...` | **Atlas URI was not provided** — local MongoDB 8.2 is used and verified connected (`dbState: 1`). |
| **Cloudinary** | `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET` (all empty) | `POST /api/upload/image` uploads multipart field `image` and returns Cloudinary `secure_url` | Returns **HTTP 503** with honest message (verified by integration tests). Mobile `ImageUploader` shows the warning, keeps a **device-local preview**, offers **Retry Upload** and a **manual `https://` URL field**, and never blocks wizard progress. |
| **AI writing assistant** | `AI_API_KEY`, `AI_API_URL`, `AI_MODEL` (OpenAI-compatible chat completions) | Calls configured LLM; returns `source: "ai", fallback: false` | Returns **HTTP 200** with built-in template-based smart suggestions (`fallback: true`, `notice` explaining why) for summary, project description, content improvement, headline, and skill suggestions. All 5 endpoints verified HTTP 200. |
| **SMTP / Email** | Not integrated | — | `POST /api/auth/forgot-password` generates a 30-minute hashed reset token in MongoDB and logs it to the server console. When `NODE_ENV !== 'production'`, it also returns `resetToken` in JSON — the app's Forgot Password screen shows the token with a warning badge and passes it pre-filled into Reset Password. In production mode without SMTP, `resetToken` is omitted from JSON, so email delivery would still be required for real users. |

---

### 6. Application Features

- **Auth & Profile:** Splash with session restore, Onboarding, Login, Sign Up (bcrypt), Forgot/Reset Password (token-based), Profile tab, Edit Profile (name, bio, profile image), Change Password (wrong current password returns 401 without logging the user out globally), Delete Account (password + `DELETE` confirmation; cascades portfolios & analytics). JWT stored in Android Keystore via `react-native-keychain` with AsyncStorage fallback; global 401 handler auto-logs out expired sessions.
- **8 real reusable web templates** (MongoDB-seeded + React components in `portfolio-web/src/templates/`):
  1. `modern-developer` — Modern Developer
  2. `minimal-developer` — Minimal Developer
  3. `dark-code-portfolio` — Dark Code Portfolio
  4. `professional-tech-portfolio` — Professional Tech Portfolio
  5. `creative-designer` — Creative Designer
  6. `minimal-uiux-designer` — Minimal UI/UX Designer
  7. `modern-creative-portfolio` — Modern Creative Portfolio
  8. `visual-showcase-portfolio` — Visual Showcase Portfolio
- **9-step Portfolio Wizard** (`PortfolioWizardScreen.tsx`):
  1. Category & Template
  2. Personal Information
  3. Skills & Expertise
  4. Education
  5. Experience & Internships
  6. Projects (CRUD synced immediately to `/api/portfolios/:id/projects` endpoints)
  7. Certifications & Achievements
  8. Contact & Socials
  9. Review & Publish (client pre-flight checklist + server validation showing exact missing fields on HTTP 400)
  - Server draft auto-save/continue, plus local AsyncStorage backup draft (`@pp_wizard_draft_<id>`) with restore banner, exit confirmation (Save Draft & Exit / Discard / Keep Editing), and AI Assist buttons across steps/modals.
- **Design Customization:** 6 color pickers (`themeColor`, `secondaryColor`, `backgroundColor`, `cardColor`, `textColor`, `mutedTextColor`) with hex validation + swatches + 6 curated theme palettes, 6 font families, font size, nested typography (`headingWeight`, `lineHeight`, `letterSpacing`), layout style (`classic`, `cards`, `minimal`, `split`), hero style (`left`, `centered`, `banner`), and per-section visibility switches + Up/Down reordering for all 8 sections. Split-screen / full-screen live WebView preview (mobile/desktop viewport toggle, ~300ms debounce) pushes JSON directly into `/preview/live` via `postMessage` + `window.__PP_LIVE_PORTFOLIO__` (no page reload required).
- **Publish / Unpublish / Slugs / Public URLs:** Server-enforced unique slugs (`ensureUniqueSlug`), incomplete portfolios rejected on publish (`details.missing` returned to UI), draft/unpublished URLs return 404 to the public while owners still access them. Public pages at `/portfolio/<slug>` and public JSON at `/api/public/portfolios/<slug>` require **no login**.
- **Analytics:** Per-portfolio views, unique visitors, `lastViewedAt`, and `dailyViews` time series (`AnalyticsScreen` + `PortfolioDetailScreen` + Dashboard stats) incremented by public visits.
- **In-app WebView Viewers & Sharing:** `PublicPortfolioViewerScreen` with URL bar, desktop scaling toggle, reload, Share / Open in Browser / Copy link, and friendly unpublished (404) state. `LivePreviewScreen` and template preview from templates gallery.

---

### 7. Release Signing (Keystore Reuse & Backup)

- **Keystore:** `mobile/android/app/portfoliopilot-upload.keystore`
- **Alias:** `portfoliopilot`
- **Properties file:** `mobile/android/keystore.properties` (`storeFile=portfoliopilot-upload.keystore`, resolved relative to `mobile/android/app/` by `app/build.gradle`).
- **Backup outside git (already created — do not delete):**
  - `D:\dev-tools\keystore-backup\portfoliopilot-upload.keystore`
  - `D:\dev-tools\keystore-backup\keystore.properties`
  - `D:\dev-tools\keystore-backup\SIGNING_CREDENTIALS_BACKUP.txt`
- **Never overwrite or regenerate the keystore on rebuilds.** All future release APKs must be signed with this same key so Android treats them as updates to the same app. Keep the backup in a second safe location (e.g., password manager or encrypted drive).
- **Security:** `.gitignore` excludes `.env`, `**/keystore.properties`, `**/*.keystore`, and `**/android/local.properties` (only `debug.keystore` is exempted). `keystore.properties.example` is safe to commit.

### Rebuilding the Signed Universal Release APK

```powershell
$env:PATH = "D:\dev-tools\node22;D:\dev-tools\jdk-17\bin;$env:PATH"
$env:JAVA_HOME = "D:\dev-tools\jdk-17"
$env:ANDROID_HOME = "D:\Android\Sdk"
Remove-Item Env:JAVA_TOOL_OPTIONS -ErrorAction SilentlyContinue

# Rebuild web renderer first if portfolio-web changed (Express serves dist/)
cd D:\mockrecord\mock\Common-Template\portfolio-web
npm run build

cd D:\mockrecord\mock\Common-Template\mobile\android
.\gradlew.bat assembleRelease --no-daemon

Copy-Item .\app\build\outputs\apk\release\app-release.apk D:\mockrecord\mock\Common-Template\apk\PortfolioPilot.apk -Force
```

Because no ABI splits are enabled in `app/build.gradle`, `assembleRelease` produces a single **universal APK** containing all ABIs (`armeabi-v7a`, `arm64-v8a`, `x86`, `x86_64`).

Verify the signature and manifest:
```powershell
& "D:\Android\Sdk\build-tools\35.0.0\apksigner.bat" verify --verbose --print-certs D:\mockrecord\mock\Common-Template\apk\PortfolioPilot.apk
& "D:\Android\Sdk\build-tools\35.0.0\aapt.exe" dump badging D:\mockrecord\mock\Common-Template\apk\PortfolioPilot.apk
```

Install on a connected device:
```powershell
adb devices -l
adb install -r D:\mockrecord\mock\Common-Template\apk\PortfolioPilot.apk
# Optional: forward device port 5000 to PC port 5000, then pick "Localhost (ADB Reverse)" in Server Settings
adb reverse tcp:5000 tcp:5000
```

---

### 8. Verification Summary (Honest Status)

**Deliverable APK (built & verified on this machine):**
- **Location:** `D:\mockrecord\mock\Common-Template\apk\PortfolioPilot.apk` (in the root `apk/` folder — no nested `PortfolioPilot/apk` created)
- **Build command result:** `gradlew.bat assembleRelease lintVitalRelease --no-daemon` -> `BUILD SUCCESSFUL` (post-audit rebuild on 2026-12-29 at 20:29:49 IST; `lintVitalRelease` re-verified `BUILD SUCCESSFUL`)
- **Size:** `54,351,578` bytes (`51.83 MiB`)
- **SHA-256:** `cd1b8ef8127bba4cb73f3735ef3a2c40e31233c17bfc8cf18e7cfe097cc125fb`
- **Manifest (`aapt dump badging`):** `package name='com.portfoliopilot.app' versionCode='1' versionName='1.0.0'`, `application-label:'PortfolioPilot'`, `launchable-activity name='com.portfoliopilot.app.MainActivity'`, `minSdk 24`, `targetSdk 35` (`compileSdk 35`). Compiled manifest includes `android:usesCleartextTraffic="true"` (`0xffffffff`) and `android:networkSecurityConfig`.
- **Universal native code:** `native-code: 'arm64-v8a' 'armeabi' 'armeabi-v7a' 'x86' 'x86_64'` — `arm64-v8a`, `armeabi-v7a`, `x86`, `x86_64` all contain all 11 native `.so` libraries each (`libreactnative.so`, `libhermes.so`, `libfbjni.so`, `libjsi.so`, `librnscreens.so`, `libconceal.so`, Fresco libs, etc.; `libconceal.so` also appears under `armeabi` from its AAR).
- **Bundled assets:** Hermes-compiled `assets/index.android.bundle` (1,497,888 bytes; Hermes bytecode magic `C6 1F BC 03` verified) and all 19 `.ttf` font files covering every `react-native-vector-icons` icon family including `Ionicons.ttf` in `assets/fonts/`.
- **Signature (`apksigner verify --verbose --print-certs`):** `Verifies` = true, **v2 APK Signature Scheme verified** (1 signer). Signer DN `CN=PortfolioPilot, OU=Mobile Development, O=PortfolioPilot, L=Bengaluru, ST=Karnataka, C=IN` (RSA 2048, SHA256withRSA, valid 2026-12-29 to 2056-12-21). Certificate SHA-256 `6c6fe4a7181c5cf863cdaf1d8a27ccc3f79259777fc2e80ee636a2d446cb18bb` **matches `portfoliopilot-upload.keystore`** (`keytool` verified — not the debug keystore).
- **Keystore integrity:** Live keystore SHA-256 (`a07d2b8b...e1204a`) is byte-for-byte identical to `D:\dev-tools\keystore-backup\portfoliopilot-upload.keystore` (never regenerated/overwritten).

**Other verified checks on this machine:**
- `tsc --noEmit` on `mobile/` — 0 TypeScript errors.
- Production Metro bundle (`react-native bundle --platform android --dev false`) — succeeds; all 9 native modules autolink (`async-storage`, `clipboard`, `netinfo`, `image-picker`, `keychain`, `safe-area-context`, `screens`, `vector-icons`, `webview`).
- Backend integration suite (`src/tests/integration.test.js`) — **29/29 passed** against live Express + local MongoDB (includes new regression tests for stable project/education `_id`s across full saves, `Portfolio.views` persistence without bumping `updatedAt`, exact free custom slugs + 409/400 slug validation, stripping `file://`/`content://` profile images, and password-required account deletion).
- Wizard contract verification (`portfolioDraft.ts` `formToPayload` / `portfolioToForm` executed directly against the live backend) — **7/7 passed** (Next full save -> project edit/delete without 404, Design Studio customization-only save not wiping content or being clobbered on publish, publish/public HTML + JSON access, views persistence, unpublish/re-publish slug preservation).

**Bugs fixed during full-stack audit (verified by tests above):**
1. **Project edit/delete 404 after wizard "Next" / "Save Draft":** backend array normalization stripped subdocument `_id`s on every full `PUT /portfolios/:id`, causing Mongoose to regenerate project `_id`s while mobile kept stale IDs. Fixed by preserving valid deduplicated `_id`s for projects, education, experience, certifications, and achievements, syncing `projects` from save/publish responses in `PortfolioWizardScreen`, and adding 404 fallbacks in mobile project save/delete.
2. **Design Studio customization overwritten on next wizard save/publish:** `customization` changes saved in Design Studio were not merged back into wizard form state. Fixed via focus listener refresh after `Customization` and syncing `customization` from publish responses.
3. **Publish/share and Live Preview staleness:** share fallback used raw portfolio title instead of slug (now tracks `slug` and uses `buildPublicUrl`); `LivePreviewScreen` refresh button only reloaded WebView with stale props (now re-fetches portfolio by ID when not an unsaved wizard draft).
4. **`Portfolio.views` stayed 0 in dashboard/profile stats:** public view incremented `Analytics` only in memory. Now persisted to `Portfolio.views` via `Portfolio.updateOne(..., { timestamps: false })` so `updatedAt`/recently-edited order is not disturbed; `/portfolios` list stats now aggregate `Portfolio.views` across all user portfolios instead of current page only.
5. **Custom slugs unexpectedly suffixed or ignored:** explicit free slugs (e.g. `my-portfolio`) previously went through `ensureUniqueSlug` and always got a random `-xxxxxx` suffix. Now free valid slugs (>= 3 chars) are preserved exactly on create/update; `updatePortfolio` rejects taken slugs with `409` and invalid short slugs with `400`; publish preserves clean slug or generates unique fallback.
6. **Local device URIs stored in public profile image:** `normalizePersonalInfo` used `cleanUrl(...) || pi.profileImage` which stored `file://`/`content://` strings. Now uses `cleanUrl(...)` only, matching projects and user profile.
7. **Unauthenticated account deletion & generic modal error text:** `DELETE /api/users/account` previously deleted the account even with `{}` (no password). Now requires `password` (`400` if missing, `401` if wrong) and keeps `confirmText` optional when supplied must be `DELETE`. `ProjectFormModal` now displays server error messages via `getErrorMessage` instead of raw Axios status text, and `customization.profileImage` override is respected consistently.
- End-to-end API + public web checks — **20/20 passed** (register/login, password change & wrong-password safety, profile update, all 8 templates + `/preview/<key>` + `/thumbnails/*.png`, all 5 AI fallback endpoints, incomplete-publish 400 with missing details, project sub-endpoint CRUD, customization persistence, publish via LAN IP producing LAN `publicUrl`, unauthenticated `/portfolio/<slug>` HTML + bundle + `/api/public/portfolios/<slug>` JSON, `/preview/live`, analytics increments and `dailyViews`, `computeCustomization` honoring custom colors/fonts/order/hidden sections, forgot/reset password, unpublish -> public 404, delete portfolio & account).
- Server-side rendering (`react-dom/server` via esbuild) of all **8/8 real template components** with custom data and custom colors — all render non-trivial HTML (8k–20k chars) with theme variables applied.
- Built `portfolio-web/dist` bundle contains **no hardcoded `localhost` URLs** (`baseURL: '/api'` relative), so public pages work from LAN IPs and `adb reverse`.

**External services not active (documented above, never faked):**
- MongoDB Atlas (local MongoDB used), Cloudinary (503 fallback + local preview/URL input), OpenAI/AI API key (local fallback returns `fallback: true`), SMTP email (dev reset-token flow).

**Not verified on hardware / emulator (environment limitation):**
- **No physical Android phone is attached (`adb devices -l` is empty) and no emulator/system image is installed in `D:\Android\Sdk`.** Consequently, installing and launching the release APK on a device, real touch navigation through screens, camera/gallery picker UI, and on-device WebView rendering have **not** been executed here. All native configuration, signing, autolinking, JS bundling, and backend contracts have been verified to the maximum extent possible without a target device.
