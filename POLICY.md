# 開発方針 / Development policy

## 通信とデータ / Transport and data

内部・外部とも REST API を禁止する。open-cosmo と VersionLessAPI の方針で単一の GraphQL スキーマを維持し、登録済み操作に限定する。REST が必須の機能は保留する。公開 CSV ファイルはデータとして取得し、祝日の生成と検証には RJSON light を使用する。公開範囲は非公開、プライバシーは ON を初期値とする。鍵、トークン、個人情報をコミットしない。

Use versionless GraphQL with trusted operations through open-cosmo. VersionLessAPI forbids version paths in this project. Prohibit REST clients and servers, including third-party integrations. Defer REST-only features. Download public CSV files as data and generate and validate holiday records using RJSON light. Default to private visibility and privacy on. Keep keys, tokens and personal data out of Git.

## 検証とリリース / Verification and releases

不具合を再現し、原因、修正、確認方法を記録する。基盤修正は専用ブランチで行い、再ビルド、回帰試験、デバッグを実施する。既存機能と履歴を維持し、強制 Push を禁止する。

Reproduce defects and document causes, fixes and verification. Use dedicated branches for upstream fixes. Rebuild, run regression tests and debug. Preserve features and history. Never force push.

スキーマと Protobuf の配備前に `wgc subgraph check` を必須とする。廃止予定のフィールドは利用がなくなるまで維持する。品質ゲート失敗・未検証時は正式リリース禁止。

Require `wgc subgraph check` before schema or Protobuf deployment. Retain deprecated fields until telemetry shows zero usage. Block releases on failed or unverified gates.

## 2026-12-16 / 作業停止時点の記録 / Work paused

移行元と F ドライブのコピーで、追記前のコミットが `c89a1ae` と一致しました。試作版は3か月表示、矢印キーによる日付移動、暦で10年を上限とする Shift 範囲選択に対応しています。Android ではシステムバーと見出しの重なりを避けるため、WebView の外側に余白を確保しています。

Before this update, the source and the F drive copy both pointed to `c89a1ae`. The prototype shows three months, supports arrow-key navigation and limits Shift selections to ten calendar years. On Android, the layout reserves space outside the WebView to keep the heading clear of system bars.

移行時の記録では Android の Gradle ビルドは成功し、Lint はエラー0件、警告5件でした。Windows 用の `dist/installer.exe` もコピーされています。移行後の再ビルドとインストール確認は未実施です。

The copied Android logs show a successful Gradle build and a lint report with zero errors and five warnings. The Windows copy includes `dist/installer.exe`. A fresh build and installation check on the new drive are pending.

### 検証結果の扱い / Reporting verification

コピーしたログと移行後の実行結果を区別します。再検証時は対象コミット、OS、実行したテスト、残る警告を記録します。Google 連携の提供状況は認証、共有範囲、プライバシー制御とともに確認します。

Distinguish copied logs from checks run after migration. Record the commit, operating system, tests and outstanding warnings for each new run. Verify authentication, sharing scope and privacy controls when assessing Google integration.

## 2026-12-16 / Verification on drive F / F ドライブでの再検証

The Rust test target built successfully but contained zero tests. Track browser and Android results separately.

Rust のテスト対象はビルドに成功しましたが、テスト件数は0件です。ブラウザーと Android の結果は個別に記録します。

## 2026-12-16 / Distribution checks / 配布物の検証

Keep debug APKs separate from store distribution. The Android build check does not cover calendar interactions on a phone.

デバッグ APK はストア配布用と区別します。Android ビルド確認にはスマホでのカレンダー操作は含みません。

## open-calendar — acceptance criteria / 判定基準

Use synthetic events. Record APK and bundle builds, lint warnings and device results separately.

架空の予定を使います。APK とバンドルのビルド、Lint 警告、実機の結果を分けて記録します。

## Local dates / 現地の日付

Evaluate all-day ranges by local calendar date. Preserve the original input timestamps.

終日範囲は現地の日付で判定し、入力時刻を変更しません。

## Shift + arrow keys / Shift と矢印キー

Changing a keyboard range must preserve earlier selections and keep focus on the new endpoint.

キー操作で範囲を変更しても以前の選択を保持し、移動先にフォーカスを残します。

## Calendar privacy / 予定の保護

The browser encrypts selections and events with AES-GCM. The server receives ciphertext and a derived bearer token. It accepts three trusted GraphQL operations and uses the existing RPoem ConnectRPC methods. A single writer checks revisions. Do not run multiple writers without shared atomic updates.

選択日と予定はブラウザーで AES-GCM 暗号化します。サーバーには暗号文とコードから導出した認証トークンを送ります。登録済み GraphQL 操作3件から既存の RPoem ConnectRPC を利用します。更新の競合検査は単一プロセス内で行います。共有の原子的更新を導入するまで書き込みプロセスを増やしません。

## 2026-12-18 / Verification record

The date, browser and public sync checks passed as recorded in both READMEs. Gradle 8.14.3 / AGP 8.11.0 rebuilt the APK and AAB successfully; both packages contain the web sync assets. Lint reported 0 errors and 5 warnings. Record device installation and launch separately; those checks were not run.

## 2026-12-19 / Android widget / ウィジェット

APK and AAB builds passed. Lint reported 0 errors and 3 warnings. The Android launcher uses an adaptive calendar icon. The widget keeps its painted background with transparent margins and includes today’s date in its accessibility label. Check the icon, margins and date announcement on a device.

APK・AAB ビルド成功。Lint はエラー0件、警告3件です。Android にアダプティブアイコンを追加しました。ウィジェットはカレンダーの背景色を維持し、余白を透明にしました。読み上げ用の説明に当日の日付を追加しました。次は実機でアイコン、余白、日付の読み上げを確認してください。

`gradle -p android assembleDebug bundleRelease lintDebug --offline --no-daemon`


## VPS · site-check

Check loopback static content without credentials. Never log response bodies. / 認証情報を使わずローカルの静的ファイルを検査し、応答本文は記録しません。
