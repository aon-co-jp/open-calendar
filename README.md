# open-calendar — 壁カレ（オープン・ソース版）

**壁に掛けたカレンダーのように、前後の月と予定をひと目で。**

A three-month calendar for your desktop, with Google Calendar events and the Gmail messages behind them.

## 試作版の使い方 / Using the prototype

Windows x64 では [Actions](https://github.com/aon-co-jp/open-calendar/actions/workflows/quality.yml) の成功した Windows-preview を展開し、**installer.exe** を開いて「インストール」を押します。WebView2 Runtime が必要です。.NET は同梱しています。最小化すると通知領域に常駐します。アイコンの右クリックで自動起動を設定できます。

On Windows x64, extract Windows-preview from a successful [Actions](https://github.com/aon-co-jp/open-calendar/actions/workflows/quality.yml) run. Open **installer.exe** and press インストール. WebView2 Runtime is required. .NET is bundled. Minimize to the tray and right-click the icon to toggle startup.

Android 8 以降ではデバッグ APK と未署名 AAB をビルドできます。ウィジェットは日付と今日の強調のみです。両 OS とも試作版で、正式配布用の署名はありません。

Android 8 and later support the debug APK and unsigned AAB build targets. The widget shows dates and highlights today. Neither platform has a production signature.

### 実装済み / Implemented

- 前月・当月・翌月、年入力、月移動、Shift 範囲選択、複数選択、曜日別7色、日本語・英語の切り替え。選択は一時的です。
- Three months, year input, month navigation, Shift ranges, disjoint selection, seven weekday colors and Japanese/English UI. Selections are temporary.
- 毎年、翌年12月31日までの日付を自動算出します。[内閣府](https://www8.cao.go.jp/chosei/shukujitsu/gaiyou.html)の日本の祝日・休日を1955年から2027年末まで同梱。起動時とアプリ実行中の24時間ごとに公式 CSV を取得し、検証後に反映します。未公表分は未確定と表示し、オフライン時は収録済みデータを使います。
- The date horizon advances each year through December 31 of the following year. Bundled Japanese holidays cover 1955–2027. The app checks the [Cabinet Office](https://www8.cao.go.jp/chosei/shukujitsu/gaiyou.html) CSV at startup and every 24 hours while running, applies validated updates, flags unpublished dates and retains offline data.

### 未実装 / Pending

Google カレンダー・Gmail、認証、共有、プライバシー制御、分類、海外の祝日、サーバー連携は未実装です。以下の構想と区別してください。

Google Calendar, Gmail, sign-in, sharing, privacy controls, classification, international holidays and server integration are planned. The following scenarios describe the product roadmap.

[日本語](#日本語) · [English](#english)

## 日本語

壁カレ（オープン・ソース版）は、祝日を含む3か月分のカレンダーをデスクトップに常時表示し、予定と関連メールを一緒に確認できるアプリを目指しています。

**開発状況**　Windows・Android の試作版です。以下の利用例は開発目標を含みます。Google 連携は未実装です。

### 予定の日からメールを探す

月曜日に届いたメールに「金曜日の14時に打ち合わせ」と書かれていた場合、**受信日時**を選べば月曜日、**予定日時**を選べば金曜日の14時から同じメールを探せるようにします。

1. Gmailの検索基準を「受信日時」または「予定日時」から選びます。
2. 「昨日」「今日」「明日」でその日の予定を含むメールを表示します。日付と時刻は分単位まで指定できます。
3. 必要に応じて検索範囲を前後に広げます。日・週・月・年を組み合わせられます。
4. ゴミ箱と迷惑メールも検索対象に含められます。検索条件と対象フォルダは日英で案内します。

年はスクロールまたは数字入力で、月はカレンダーのスクロールで選択します。マウスとキーボードの両方に対応する予定です。Shiftキーで週・月・年をまたぐ範囲を選び、「連続で範囲指定しますか？」で連続した日付と個別の日付を選び分けられるようにします。

### 色とタグで整理する

| 表示範囲 | Gmailの色分け |
| --- | --- |
| 週 | 曜日ごとに7色を割り当て、前後の週も同じ曜日に同じ色を使用 |
| 月 | 週ごとに色分け |
| 年 | 月ごとに色分け |

曜日と週の組み合わせ、週・月の自動タグ付け、取引先別・仕事内容別の色分けも予定しています。

### カレンダー連携とプライバシー

- オフライン利用と Google カレンダーとの双方向同期を計画しています。予定を読み取り、追加・編集できるようにします。共有範囲は「公開」「指定した仲間のみ」「非公開」から選びます。実際の共有方法はGoogle側の権限に合わせて設計します。
- プライバシーモードは初期設定でオンです。LINE連携またはメールでワンタイムパスワードを受け取る方式を計画しています。
- オフの場合は、信頼できる端末で毎回のログインを省略できるようにします。Googleアカウントへのアクセス許可は別に必要です。

### 対応環境と開発順序

1. **Windows・Android** — 最優先。Windowsでは常駐表示・自動起動・EXE/MSI 配布、Androidではホーム画面ウィジェット・APK/AAB 作成・タッチ操作を中心に検証します。
2. **Linux** — デスクトップ環境への移植を進めます。
3. **macOS・iPhone（iOS）** — 実機で検証できる環境が整い次第、対応を進めます。

日本語を標準とし、英語に切り替えられるようにします。国や米国の州に応じた祝日・振替休日と地域設定も選択できるようにする予定です。

### 技術方針と品質管理

| 領域 | 採用候補と検証内容 |
| --- | --- |
| 画面 | RFaRea の WASM で日付を配置し、RHTML で構造を検査。RCSS、RTypeScript、RBootStrap は評価予定 |
| アプリ・サーバー | RFaRea の入力検証と Hyper + Tokio を評価。RMojo は Python 風の構文と Rust の実行基盤を検討 |
| データ・通信 | RJSON light で祝日データを検証。aruaru-db と open-cosmo による VersionLessAPI を計画 |
| 配備 | ConoHa VPSで試作版の運用を検証 |

互換性、速度、安全性は検証項目です。移植手順は `PORTING.md`、開発・運用方針は `POLICY.md` に記載しています。

リリース前にはビルド、静的解析、自動テスト、実機確認を行う方針です。特に年末年始、うるう日、時差、メールの受信日と予定日の違い、共有範囲の誤設定を重点的に確認します。日英の表記、リンク、Markdownも点検し、修正した不具合には再発防止テストを追加します。

## English

Kabe-Kare (Open Source Edition) is a planned desktop calendar that keeps three months and their holidays in view. It will connect Google Calendar events with related Gmail messages.

**Prototype status** — Windows and Android builds are available for testing. The scenarios below include planned features. Google integration is pending.

### Find an email by the date of the event

Suppose an email arrives on Monday inviting you to a meeting at 2 p.m. on Friday. Search by **received time** to find it on Monday, or by **event time** to find the same message at 2 p.m. on Friday.

1. Choose whether to search Gmail by received time or event time.
2. Select **Yesterday**, **Today**, or **Tomorrow** to find messages about that day's events. For a narrower search, specify a time down to the minute.
3. Extend the range in either direction using any combination of days, weeks, months, and years.
4. Include Trash and Spam when needed. Search prompts will explain the date criteria and folders in Japanese and English.

Scroll through years or enter a year directly. Scroll through monthly calendars with the mouse or use the keyboard. Shift selection will span weeks, months, and years. A “Select a continuous range?” prompt will let you choose between a continuous span and separate dates.

### Organize messages with colors and tags

| View | Planned Gmail color scheme |
| --- | --- |
| Week | Seven weekday colors, consistent across adjacent weeks |
| Month | One color per week |
| Year | One color per month |

Plans also include combining weekday and week colors, automatically tagging messages by week and month, and grouping them by client or type of work.

### Calendar access and privacy

- Support offline use and two-way Google Calendar sync. Read, add, and edit Google Calendar events. Choose public, selected group, or private sharing, subject to Google's permission model.
- Privacy mode will be on by default. The planned sign-in options use a one-time password delivered through LINE or email.
- Turning privacy mode off will allow trusted devices to skip repeated sign-ins. Access to a Google account still requires separate authorization.

### Platforms and priorities

1. **Windows and Android** come first. Testing will focus on desktop residency, startup and EXE/MSI packaging on Windows and a home screen widget, APK/AAB builds and touch controls on Android.
2. **Linux** is the next desktop target.
3. **macOS and iPhone (iOS)** will follow when physical devices are available for testing.

Japanese will be the default language, with English as an option. Regional settings will include holidays and observed dates by country and US state.

### Engineering and quality

| Area | Proposed tools and evaluation goals |
| --- | --- |
| Interface | RFaRea WASM positions dates. RHTML checks markup. RCSS, RTypeScript and RBootStrap remain candidates. |
| Application and server | Evaluate RFaRea validation and Hyper + Tokio, plus Python-like syntax with Rust execution via RMojo. |
| Data and communication | RJSON light validates holiday data. Plan for aruaru-db and VersionLessAPI through open-cosmo. |
| Deployment | Test prototype hosting on ConoHa VPS. |

Compatibility, performance, and security still need testing. See `PORTING.md` for platform-specific instructions and `POLICY.md` for development and operations.

Release checks will cover builds, static analysis, automated tests, and physical devices. Priority cases include year boundaries, leap days, time zones, differences between message and event dates, and unintended sharing. Reviews will also check both languages, links, and Markdown. Bug fixes should include regression tests.

## 採用予定の技術 / Planned technology stack

[aon-co-jp](https://github.com/aon-co-jp) の既存実装を調査し、互換性、性能、安全性を検証してから統合します。

We will evaluate compatibility, performance and security before integrating existing aon-co-jp projects.

| 基盤 / Project | 用途・検証内容 / Intended role and checks |
| --- | --- |
| [RHTML](https://github.com/aon-co-jp/RHTML) · [RCSS](https://github.com/aon-co-jp/RCSS) · [RTypeScript](https://github.com/aon-co-jp/RTypeScript) · [RBootStrap](https://github.com/aon-co-jp/RBootStrap) | Rust による HTML5・CSS3・TypeScript・Bootstrap 互換性の検証 / Test Rust implementations against HTML5, CSS3, TypeScript and Bootstrap |
| [RFaRea](https://github.com/aon-co-jp/RFaRea) | FastAPI・React・Next.js・Nest.js 互換を目標とする Rust 基盤 / Rust framework targeting FastAPI, React, Next.js and Nest.js compatibility |
| [RMojo](https://github.com/aon-co-jp/RMojo) | Python 風の構文と Rust による内部処理 / Python-like syntax with Rust internals |
| [RJSON](https://github.com/aon-co-jp/RJSON) | 祝日データの生成と検証 / Generate and validate holiday data with the light module |
| [aruaru-db](https://github.com/aon-co-jp/aruaru-db) | 予定と同期状態の保存 / Store events and sync state |
| [open-cosmo](https://github.com/aon-co-jp/open-cosmo) | GraphQL ゲートウェイ、ルーター、スキーマ管理 / GraphQL gateway, router and schema registry |

### 通信設計 / VersionLessAPI

バージョン番号を付けない単一の GraphQL スキーマを後方互換に保ちます。クライアントは登録済みの操作で必要な項目だけを取得します。内部・外部とも REST API は使用しません。REST 専用の連携は保留します。現在の通信は内閣府の公開 CSV ファイルの取得のみです。open-cosmo への接続は未実装です。

Maintain one backward-compatible, versionless GraphQL schema. Clients request only the fields they need through trusted operations. No internal or external REST APIs are allowed. Defer integrations requiring REST. The only current application download is a public Cabinet Office CSV file. Gateway integration is pending.

## 開発方針 / Engineering policy

- 小さなミスを減らすため、表記、リンク、構文、日付の境界値を確認します。既存機能を原則維持します。
  Check spelling, links, syntax and date boundaries to catch small mistakes. Preserve existing features by default.
- 不具合を再現してから原因、修正方針、確認方法を記録し、修正後に再ビルド、再テスト、デバッグを行います。基盤側の修正は専用ブランチで行います。
  Reproduce bugs, record the cause, proposed fix and verification steps, then rebuild, retest and debug. Fix upstream issues on dedicated branches.
- API キー、認証情報、個人情報を登録しません。Google OAuth、LINE 認証、ConoHa VPS の利用には別途設定が必要です。
  Never commit API keys, credentials or personal data. Google OAuth, LINE authentication and ConoHa VPS require separate configuration.
- リポジトリの削除、強制プッシュ、既存履歴の破壊を禁止します。
  Never delete the repository, force-push or rewrite existing history.

### GitHub Actions 品質ゲート計画 / Planned GitHub Actions quality gates

| 区分 / Category | 検査項目 / Checks |
| --- | --- |
| ビルド / Build | コンパイル、構文、静的解析、Windows・Android ビルド / Compilation, syntax, static analysis, Windows and Android builds |
| 動作 / Behavior | 単体、統合、E2E、回帰、API 互換性 / Unit, integration, end-to-end, regression and API compatibility tests |
| 安全性 / Safety | セキュリティ、メモリ安全性、依存関係の脆弱性、秘密情報の混入 / Security, memory safety, dependency vulnerabilities and secret scanning |
| 性能 / Performance | ベンチマークによる性能劣化の検出 / Benchmarks to detect performance regressions |

スキーマまたは Protobuf の変更は配備前に `wgc subgraph check` で検査します。未実装・未検証・未測定の項目は完了扱いにせず、必須ゲートがすべて合格するまで正式リリースを停止します。

Run `wgc subgraph check` before deploying schema or Protobuf changes. Keep unimplemented, unverified or unmeasured work open. Block official releases until all required gates pass.

## 2026-12-16 / 作業停止時点の記録 / Work paused

移行元と F ドライブのコピーで、追記前のコミットが `c89a1ae` と一致しました。試作版は3か月表示、矢印キーによる日付移動、暦で10年を上限とする Shift 範囲選択に対応しています。Android ではシステムバーと見出しの重なりを避けるため、WebView の外側に余白を確保しています。

Before this update, the source and the F drive copy both pointed to `c89a1ae`. The prototype shows three months, supports arrow-key navigation and limits Shift selections to ten calendar years. On Android, the layout reserves space outside the WebView to keep the heading clear of system bars.

移行時の記録では Android の Gradle ビルドは成功し、Lint はエラー0件、警告5件でした。Windows 用の `dist/installer.exe` もコピーされています。移行後の再ビルドとインストール確認は未実施です。

The copied Android logs show a successful Gradle build and a lint report with zero errors and five warnings. The Windows copy includes `dist/installer.exe`. A fresh build and installation check on the new drive are pending.

Google カレンダー、Gmail、認証、共有、プライバシー制御、分類、海外の祝日、サーバー連携は未実装です。日付の選択は一時的です。

Google Calendar, Gmail, authentication, sharing, privacy controls, categorization, international holidays and server integration remain pending. Date selections are temporary.

## 2026-12-16 / Verification on drive F / F ドライブでの再検証

Five date tests passed in each of Asia/Tokyo and America/New_York. Edge passed the rollover and mobile layout checks. The Windows x64 installer passed isolated installation, web asset comparison and launch checks.

東京とニューヨークの各タイムゾーンで日付テスト5件ずつが合格しました。Edge の日付更新とモバイル表示、Windows x64 の分離インストール、Web ファイル照合、起動試験にも合格しました。

## 2026-12-16 / Distribution checks / 配布物の検証

After migration the Android debug APK and release bundle built successfully. Lint reported zero errors and four warnings.

移行後に Android のデバッグ APK とリリース用バンドルを生成しました。Lint はエラー0件、警告4件でした。

## 互換性の確認

12月と1月をまたぐ3か月表示を確認します。Windows、Android、Web でタイムゾーンを2種類に切り替え、終日予定の日付を比較します。

## Compatibility check

Check the three-month view across December and January. Compare all-day event dates in two time zones on Windows, Android and the web.

[PORTING.md](PORTING.md) · [POLICY.md](POLICY.md) · [AGENTS.md](AGENTS.md)

## VPS · aruaru-db

VPS の通常運用では aruaru-db だけを使います。MongoDB は接続確認用に設定済みで、通常は停止しています。二重書き込みは無効です。 Web 版の手動同期は RPoem ゲートウェイを経由します。端末に DB の接続情報は置きません。

The VPS uses aruaru-db alone. MongoDB is configured for connection tests and stays stopped during normal operation. Dual writes are disabled. Manual web sync uses the RPoem gateway. Clients must not store database credentials.

## Local dates / 現地の日付

Shift selection includes both local dates even when the end time is earlier in the day.

Web 版の Shift 選択では終了時刻が開始時刻より早くても両端の日付を含めます。

## Shift + arrow keys / Shift と矢印キー

On the web, hold Shift and use the arrow keys to extend a date selection. Reverse direction to shrink it. Dates selected before the gesture stay selected.

Web 版では Shift を押しながら矢印キーで範囲を伸ばし、逆方向に戻すと縮められます。操作前の選択日は残ります。

## [Web calendar / Web 版](https://easy-web.tokyo/open-calendar/)

### 日本語の手順

1. 「予定と同期」を開き、日付と予定を入力して「反映」を押します。1日1件です。
2. 初回は「新規発行」で同期コードを取得し、安全に保管して「保存」を押します。
3. 別の端末では同じコードを入力して「読込」を押します。変更後は閉じる前に保存してください。

### English instructions

1. Open Events & sync. Enter a date and an event, then press Apply. Each date holds one entry.
2. Create a code, store it securely and press Save.
3. On another device enter the code and press Load. Save edits before closing the page.

同期コードを持つ人は閲覧・変更・削除できます。紛失したコードは復元できません。自動同期と Google カレンダー連携は未対応です。

Anyone with the code can read, edit or delete the calendar. Lost codes cannot be recovered. Automatic sync and Google Calendar integration are unavailable.

## 2026-12-18 / Resume verification

- `cargo build --locked --release --manifest-path sync/Cargo.toml` succeeded with Rust 1.100.0 on Windows x64 MSVC after fetching the missing `polling` crate.
- `node --test tests/dates.test.js tests/db-boundary.test.cjs` passed 7/7 tests in both `Asia/Tokyo` and `America/New_York`.
- `node tests/browser.cjs` passed the Edge date rollover and mobile layout checks.
- `node tests/public-sync.cjs` passed against the public service using two isolated Edge sessions and a synthetic event. Save, read, conflict rejection, delete, and the subsequent empty read passed; no synthetic record remained.
- The VPS `open-calendar.service` was active and the public calendar returned HTTP 200.
- Android build: Gradle 8.14.3 (official archive SHA-256 verified) with AGP 8.11.0 completed `gradle -p android assembleDebug bundleRelease lintDebug --no-daemon` successfully. APK `android/build/outputs/apk/debug/OpenCalendar-debug.apk` (31,442 bytes; SHA-256 `90D96D15347FA8EEACDA0FCEDB83CF0F69977666202692944E7096377EB97ECA`) and AAB `android/build/outputs/bundle/release/OpenCalendar-release.aab` (25,178 bytes; SHA-256 `7EE52AF4FD32253EA33687193EDCB3C46D818B376AA6DB554A3A9B5053D1ED5A`) both contain `assets/index.html` and `assets/sync.js`. Lint: 0 errors, 5 warnings. No device install or launch was run.

## 2026-12-19 / Android widget / ウィジェット

APK and AAB builds passed. Lint reported 0 errors and 3 warnings. The Android launcher uses an adaptive calendar icon. The widget keeps its painted background with transparent margins and includes today’s date in its accessibility label. Check the icon, margins and date announcement on a device.

`gradle -p android assembleDebug bundleRelease lintDebug --offline --no-daemon`


## VPS · site-check

Check seven required assets and at least 16 holiday dates including January 1 and November 23. In October (JST) the check switches to next year. RPoem’s Python 3 checker runs locally every 15 minutes. After three failures systemd records a failed check without restarting the application.

```sh
python3 -I /opt/site-check/RPoem/check.py /opt/site-check/open-calendar/site.json --all
journalctl -u site-check@open-calendar.service -n 12
```
