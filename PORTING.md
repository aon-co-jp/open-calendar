# 移植ガイド / Porting guide

## 共有部分 / Shared code

端末の現地日付を使う。日付キーは YYYY-MM-DD とし、UTC への変換で日付をずらさない。月末、うるう年、年越し、日付変更、オフラインを各端末で確認する。

Use device-local civil dates and YYYY-MM-DD keys. Avoid UTC shifts. Test month ends, leap years, year boundaries, midnight and offline use on each target.

## 移植先 / Targets

Windows は常駐と自動起動、Android はホーム画面の更新を個別に検証する。Linux・macOS は常駐機構、iPhone は WidgetKit とバックグラウンド制限の検討が必要。

Check residency and startup on Windows and launcher updates on Android. Future Linux and macOS ports need desktop integration. Evaluate WidgetKit and background limits for iPhone.

## サーバー / Server

## 祝日 / Holidays

内閣府の Shift_JIS CSV を保存し、以下を実行します。RJSON light が `data/holidays.rjson` を生成、検証し、共有画面用ファイルとの一致を確認します。

Save the Cabinet Office Shift_JIS CSV and run the following commands. RJSON light generates and validates `data/holidays.rjson` and verifies the bundled browser copy.

```sh
node scripts/update.cjs holidays.csv
cargo run --locked
```

## ビルド / Build

Rust、Node.js 24 以降、Windows は .NET 10 SDK と Inno Setup 6、Android は JDK 17、SDK 36 と Gradle 8.14.3 を使います。リポジトリのルートで対象のコマンドを実行してください。

Use Rust and Node.js 24 or later. Windows needs .NET 10 SDK and Inno Setup 6. Android needs JDK 17, SDK 36 and Gradle 8.14.3. Run the relevant commands at the repository root.

```powershell
rustup target add wasm32-unknown-unknown
node scripts/wasm.cjs
cargo run --locked
node --test tests/dates.test.js
./scripts/windows.ps1
gradle -p android assembleDebug bundleRelease lintDebug
```

Windows の出力は `dist/installer.exe` です。RFaRea の出典は `vendor/rfarea/SOURCE` に記録し、更新時は WASM を再生成します。

Windows produces `dist/installer.exe`. Record the RFaRea revision in `vendor/rfarea/SOURCE` and regenerate WASM after each update.

## 2026-12-16 / 作業停止時点の記録 / Work paused

移行元と F ドライブのコピーで、追記前のコミットが `c89a1ae` と一致しました。試作版は3か月表示、矢印キーによる日付移動、暦で10年を上限とする Shift 範囲選択に対応しています。Android ではシステムバーと見出しの重なりを避けるため、WebView の外側に余白を確保しています。

Before this update, the source and the F drive copy both pointed to `c89a1ae`. The prototype shows three months, supports arrow-key navigation and limits Shift selections to ten calendar years. On Android, the layout reserves space outside the WebView to keep the heading clear of system bars.

移行時の記録では Android の Gradle ビルドは成功し、Lint はエラー0件、警告5件でした。Windows 用の `dist/installer.exe` もコピーされています。移行後の再ビルドとインストール確認は未実施です。

The copied Android logs show a successful Gradle build and a lint report with zero errors and five warnings. The Windows copy includes `dist/installer.exe`. A fresh build and installation check on the new drive are pending.

### 再開手順 / Resuming work

1. F ドライブ側の文書差分を保持し、移行元の古いコピーで上書きしないでください。Preserve the documentation changes on F when reconciling the two copies.
2. Android SDK と Gradle の参照先を確認し、以下の日付テストを実行します。Check the Android SDK and Gradle paths, then run the date tests below.
3. 月末・うるう日・10年の境界で日付移動と範囲選択を確認します。Check navigation and range selection at month boundaries, leap days and the ten-year limit.
4. Android では見出しの位置と Lint 警告を再確認し、Windows では新しいインストーラーで起動を確認します。Recheck the heading and lint warnings on Android and verify startup after a fresh Windows installation.

```sh
node --test tests/dates.test.js
```

## 2026-12-16 / Verification on drive F / F ドライブでの再検証

Five date tests passed in each of Asia/Tokyo and America/New_York. Edge passed the rollover and mobile layout checks. The Windows x64 installer passed isolated installation, web asset comparison and launch checks.

東京とニューヨークの各タイムゾーンで日付テスト5件ずつが合格しました。Edge の日付更新とモバイル表示、Windows x64 の分離インストール、Web ファイル照合、起動試験にも合格しました。

Run the browser checks with playwright-core available and rebuild the Windows installer using scripts/windows.ps1.

playwright-core を用意してブラウザー試験を実行し、scripts/windows.ps1 で Windows 版を再ビルドします。

```sh
node --test tests/dates.test.js
```

## 2026-12-16 / Distribution checks / 配布物の検証

After migration the Android debug APK and release bundle built successfully. Lint reported zero errors and four warnings.

移行後に Android のデバッグ APK とリリース用バンドルを生成しました。Lint はエラー0件、警告4件でした。

Use Gradle 8.14.3, JDK 17 and Android SDK 36. The Windows installer passed isolated startup checks.

Gradle 8.14.3、JDK 17、Android SDK 36 を使用します。Windows インストーラーは分離環境での起動試験に合格しました。

```sh
gradle -p android assembleDebug bundleRelease lintDebug
```

## open-calendar — migration checklist / 移行時の確認

Check the three-month view across December and January. Compare all-day event dates in two time zones on Windows, Android and the web.

12月と1月をまたぐ3か月表示を確認します。Windows、Android、Web でタイムゾーンを2種類に切り替え、終日予定の日付を比較します。

Record the revision, environment, expected and actual results. / 対象コミット、環境、期待値、実測値を記録します。

## Local dates / 現地の日付

Run `node --test tests/dates.test.js tests/db-boundary.test.cjs` in Asia/Tokyo and America/New_York. The March 7–9, 2026 range covers three dates in both directions.

Asia/Tokyo と America/New_York で `node --test tests/dates.test.js tests/db-boundary.test.cjs` を実行します。2026年3月7日から9日は逆向きでも3日間です。

## Shift + arrow keys / Shift と矢印キー

Run `node tests/browser.cjs` with Edge and playwright-core. Check Shift across January 31 and February 1, then reverse direction.

Edge と playwright-core で `node tests/browser.cjs` を実行し、1月31日から2月1日をまたいで Shift 選択を伸縮します。

## Web sync / Web 同期

Build with `cargo build --locked --release --manifest-path sync/Cargo.toml`. Serve the binary and web directory from `/opt/open-calendar/current`. Install `sync/open-calendar.service` and provide only `OPEN_RUNO_SERVICE_API_KEY` via a root-only environment file. Route `/open-calendar` to loopback port 18192 with the prefix stripped. Run `node tests/public-sync.cjs` against the live service with synthetic data only. Backup restoration remains unverified.

`cargo build --locked --release --manifest-path sync/Cargo.toml` でビルドし、実行ファイルと web ディレクトリを `/opt/open-calendar/current` に配置します。`sync/open-calendar.service` を登録し、root 専用の環境ファイルで `OPEN_RUNO_SERVICE_API_KEY` のみ渡します。`/open-calendar` の接頭辞を除いてループバックの18192番に転送します。公開環境での `node tests/public-sync.cjs` は架空データ専用です。バックアップ復元は未検証です。

## 2026-12-18 / Resume verification

Run `cargo build --locked --release --manifest-path sync/Cargo.toml` (Rust 1.100.0, Windows x64 MSVC): passed after fetching `polling`.

Run `node --test tests/dates.test.js tests/db-boundary.test.cjs` with `TZ=Asia/Tokyo` and `TZ=America/New_York`: 7/7 passed in each zone. Run `node tests/browser.cjs`: Edge rollover and mobile layout passed.

Run `node tests/public-sync.cjs`: two isolated Edge sessions passed save, read, conflict rejection, deletion and empty read using a synthetic event; no record remained. The VPS service was active and the public calendar returned HTTP 200.

Gradle 8.14.3 (verified against the official archive SHA-256) and AGP 8.11.0: `gradle -p android assembleDebug bundleRelease lintDebug --no-daemon` passed. APK `android/build/outputs/apk/debug/OpenCalendar-debug.apk` SHA-256 `90D96D15347FA8EEACDA0FCEDB83CF0F69977666202692944E7096377EB97ECA`; AAB `android/build/outputs/bundle/release/OpenCalendar-release.aab` SHA-256 `7EE52AF4FD32253EA33687193EDCB3C46D818B376AA6DB554A3A9B5053D1ED5A`. Both contain `assets/index.html` and `assets/sync.js`. Lint: 0 errors, 5 warnings. No real-device install or launch was run.

## 2026-12-19 / Android widget / ウィジェット

APK and AAB builds passed. Lint reported 0 errors and 3 warnings. The Android launcher uses an adaptive calendar icon. The widget keeps its painted background with transparent margins and includes today’s date in its accessibility label. Check the icon, margins and date announcement on a device.

APK・AAB ビルド成功。Lint はエラー0件、警告3件です。Android にアダプティブアイコンを追加しました。ウィジェットはカレンダーの背景色を維持し、余白を透明にしました。読み上げ用の説明に当日の日付を追加しました。次は実機でアイコン、余白、日付の読み上げを確認してください。

`gradle -p android assembleDebug bundleRelease lintDebug --offline --no-daemon`


## VPS · site-check

Install `ops/site.json` in `/opt/site-check/open-calendar/` and RPoem’s `ops/check.py` in `/opt/site-check/RPoem/`. Install both RPoem unit templates in `/etc/systemd/system/` and reload systemd. / 設定と共通スクリプトを上記に配置し、RPoemのサービスとタイマーを登録してsystemdを再読み込みします。

`systemctl enable --now site-check@open-calendar.timer`

```sh
python3 -I /opt/site-check/RPoem/check.py /opt/site-check/open-calendar/site.json --all
journalctl -u site-check@open-calendar.service -n 12
```
