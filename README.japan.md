# open-calendar — 壁カレ

**壁に掛けたカレンダーのように、前後の月と予定をひと目で。**

A three-month calendar for your desktop, with Google Calendar events and the Gmail messages behind them.

[日本語](#日本語) · [English](#english)

## 日本語

壁カレは、祝日を含む3か月分のカレンダーをデスクトップに常時表示し、予定と関連メールを一緒に確認できるアプリを目指しています。

**開発状況：企画・設計段階。** 以下は開発予定の仕様です。現時点で配布できるアプリや、動作確認済みのGoogle連携はありません。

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
| 画面 | RHTML、RCSS、RTypeScript、Reaxt、RBootStrap。ReaxtではReact、Next.js、Nuxt.js、NestJS、jQueryとの互換範囲を検証 |
| アプリ・サーバー | RMojoはPythonに近い構文とRustの実行基盤の両立を目指しています。RFastAPIはFastAPIと互換性があり、Python、Mojo、RMojoのフレームワークとして動作します。 |
| データ・通信 | aruaru-dbとopen-cosmo。内部通信は独自のREST APIを設けず、既存クライアントを維持できるVersionLess APIを検討 |
| 配備 | ConoHa VPSで試作版の運用を検証 |

互換性、速度、安全性は検証項目です。移植手順は `PORTING.md`、開発・運用方針は `POLICY.md` にまとめる予定です。

リリース前にはビルド、静的解析、自動テスト、実機確認を行う方針です。特に年末年始、うるう日、時差、メールの受信日と予定日の違い、共有範囲の誤設定を重点的に確認します。日英の表記、リンク、Markdownも点検し、修正した不具合には再発防止テストを追加します。

## English

Kabe-Kare (壁カレ) is a planned desktop calendar that keeps three months and their holidays in view. It will connect Google Calendar events with related Gmail messages.

**Status: planning and design.** The features below are proposed. No application build is available yet, and Google integration has not been verified.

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
| Interface | RHTML, RCSS, RTypeScript, Reaxt, and RBootStrap. Evaluate Reaxt compatibility with React, Next.js, Nuxt.js, NestJS, and jQuery. |
| Application and server | RMojo aims to combine Python-like syntax with a Rust execution layer. RFastAPI is compatible with FastAPI and works as a framework for Python, Mojo, and RMojo. |
| Data and communication | aruaru-db and open-cosmo. Evaluate a VersionLess API that preserves existing clients without a custom internal REST API. |
| Deployment | Test prototype hosting on ConoHa VPS. |

Compatibility, performance, and security still need testing. Planned documentation includes `PORTING.md` for platform-specific instructions and `POLICY.md` for development and operations.

Release checks will cover builds, static analysis, automated tests, and physical devices. Priority cases include year boundaries, leap days, time zones, differences between message and event dates, and unintended sharing. Reviews will also check both languages, links, and Markdown. Bug fixes should include regression tests.

## 採用予定の技術 / Planned technology stack

[aon-co-jp](https://github.com/aon-co-jp) の既存実装を調査し、互換性、性能、安全性を検証してから統合します。

We will evaluate compatibility, performance and security before integrating existing aon-co-jp projects.

| 基盤 / Project | 用途・検証内容 / Intended role and checks |
| --- | --- |
| [RHTML](https://github.com/aon-co-jp/RHTML) · [RCSS](https://github.com/aon-co-jp/RCSS) · [RTypeScript](https://github.com/aon-co-jp/RTypeScript) · [RBootStrap](https://github.com/aon-co-jp/RBootStrap) | Rust による HTML5・CSS3・TypeScript・Bootstrap 互換性の検証 / Test Rust implementations against HTML5, CSS3, TypeScript and Bootstrap |
| [Reaxt](https://github.com/aon-co-jp/Reaxt) | React・Next.js・Nuxt.js・Nest.js・jQuery との連携と互換性 / Evaluate integration and compatibility with React, Next.js, Nuxt.js, Nest.js and jQuery |
| [RMojo](https://github.com/aon-co-jp/RMojo) | Python 風の構文と Rust による内部処理 / Python-like syntax with Rust internals |
| [RFastAPI](https://github.com/aon-co-jp/RFastAPI) | Rust による FastAPI 互換性の検証 / Evaluate FastAPI compatibility in Rust |
| [aruaru-db](https://github.com/aon-co-jp/aruaru-db) | 予定と同期状態の保存 / Store events and sync state |
| [open-cosmo](https://github.com/aon-co-jp/open-cosmo) | GraphQL ゲートウェイ、ルーター、スキーマ管理 / GraphQL gateway, router and schema registry |

### 通信設計 / API design

バージョン番号を付けない単一の GraphQL スキーマを後方互換に保ちます。クライアントは登録済みの操作で必要な項目だけを取得します。内部 REST API は使用しません。外部サービスが REST を要求する場合のみ専用アダプターに隔離します。

Maintain one backward-compatible, versionless GraphQL schema. Clients request only the fields they need through trusted operations. Internal REST APIs are prohibited. Isolate REST required by external providers in dedicated adapters.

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
