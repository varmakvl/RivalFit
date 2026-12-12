# RivalFit Android beta

RivalFit is an offline-first fitness challenge app based on the [RivalFit CloudCrane prototype](https://rivalfit-zanv0767wx.cloudcrane.ai/). Home shows today's steps, active challenges, and your best streak. Compete supports step, running, and workout challenges with a solo or simulated rival leaderboard. Activity supports manual entry and deletion. Friends adds demo rivals, and Profile includes seven-day trends, achievements, and Free, Plus, and Elite plan previews.

The beta uses self-reported and simulated activity. Plans, FitCoins, and challenge points are for demonstration. There is no billing, wagering, redemption, cash-out, or winner coupon.

## Run on Windows and Android

Use Node.js 24 and npm. The Android app uses Expo SDK 55. For the emulator, install Android Studio, Android SDK Platform-Tools, and an Android virtual device through Android Studio. Boot the emulator from Device Manager first. For a physical device, use a compatible Expo Go client for SDK 55. See the [Expo Android emulator setup](https://docs.expo.dev/workflow/android-studio-emulator/) and [Expo Go client downloads](https://expo.dev/go).

```powershell
Set-Location E:\RivalFit
npm ci
npm run android
```

If Expo cannot locate Android tools, set the SDK path in your PowerShell session before running the Android command.

```powershell
$env:ANDROID_HOME = "$env:LOCALAPPDATA\Android\Sdk"
$env:Path += ";$env:ANDROID_HOME\platform-tools;$env:ANDROID_HOME\emulator"
adb devices
```

For a physical phone on the same Wi-Fi network, use `npm run mobile` and scan the QR code with Expo Go. The app saves to Android storage by default. An initial Metro connection is needed when developing in Expo Go. To build a native debug app with Android Studio and Java configured, run `npx expo run:android` from `apps/mobile`. The bundle verification command generates a JavaScript/Hermes export, not an APK.

## Local API and database

```powershell
Copy-Item apps/api/.env.example apps/api/.env
npm run api
Invoke-RestMethod http://127.0.0.1:4100/health
Invoke-RestMethod http://127.0.0.1:4100/v1/state
```

The API creates `apps/api/data/rivalfit.sqlite` and applies numbered SQL migrations on startup. The initial schema stores the beta's single-athlete state atomically in one SQLite document. It includes the profile, selected preview plan, demo rivals, challenges and their participant IDs, and activity. Daily scores are calculated from activity. POST a JSON command to `/v1/commands` to create or update beta data. The command union is defined in `packages/domain/src/index.ts`. Use `GET /v1/leaderboards/:challengeId` for challenge ranks.

To try connected mode on the standard Android emulator, copy `apps/mobile/.env.example` to `apps/mobile/.env`, keep the API running and restart Expo. This points Expo Go to the Windows loopback server at `10.0.2.2:4100`. To return to on-device storage, remove the URL and restart Expo. These modes use separate stores and do not sync. The optional API is an unauthenticated, single-athlete service for local development. Keep it bound to loopback. Use HTTPS if you connect a standalone native build to a server. Existing browser storage from CloudCrane stays with the prototype and is not imported.

## Checks

```powershell
npm test
npm run typecheck
npm run bundle:android
```

A day earns one virtual point when the target is met. The highest same-day step reading counts. Distances and sessions add up per day. Rival activity is attributed separately and ties share a rank. Monthly quotas count creation dates, with a start-date fallback for older challenge records.

Money and value wording (plan preview, no cash value, fair play) is defined once in `packages/domain` and shared by the app and tests. See [docs/disclosures.md](docs/disclosures.md). Remaining prototype gaps are ranked in [docs/parity-gap-analysis.md](docs/parity-gap-analysis.md).

| Path | Contents |
| --- | --- |
| `apps/mobile` | Expo Android app and optional API configuration |
| `apps/api` | Node.js TypeScript HTTP API and SQLite persistence |
| `packages/domain` | Shared commands, calendar-day scoring, and tests |
| `database/migrations` | Versioned SQLite schema |
| `.github/workflows/ci.yml` | Install, tests, types, and Android bundle checks |
