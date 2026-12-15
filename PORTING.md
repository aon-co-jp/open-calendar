# 移植ガイド / Porting guide

## 共有部分 / Shared code

端末の現地日付を使う。日付キーは YYYY-MM-DD とし、UTC への変換で日付をずらさない。月末、うるう年、年越し、日付変更、オフラインを各端末で確認する。

Use device-local civil dates and YYYY-MM-DD keys. Avoid UTC shifts. Test month ends, leap years, year boundaries, midnight and offline use on each target.

## 移植先 / Targets

Windows は常駐と自動起動、Android はホーム画面の更新を個別に検証する。Linux・macOS は常駐機構、iPhone は WidgetKit とバックグラウンド制限の検討が必要。

Check residency and startup on Windows and launcher updates on Android. Future Linux and macOS ports need desktop integration. Evaluate WidgetKit and background limits for iPhone.

## サーバー / Server

ConoHa VPS は未対応。TLS、秘密情報の注入、バックアップ復元、ロールバックを検証してから配備する。

ConoHa VPS deployment is pending. Verify TLS, secret injection, backup restoration and rollback before deployment.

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
