# open-calendar — Claude / ChatGPT / Codex / Gemini / DeepSeek

開発開始時、技術の指定がなく対話可能なら一度だけまとめて質問する。
「自動選択で進めますか。それともサーバー、描画、マークアップ、スタイル、スクリプト、UI 部品の技術を指定しますか？」
既に指定済み、質問不要、非対話、回答なしの場合は作業を止めず下記を適用する。

At project start, if no stack is specified and interaction is welcome, ask once which technologies to use. Offer automatic selection and the choices below. Respect existing choices. Continue automatically when unanswered, noninteractive or asked to avoid questions.

- Server and SSR use Hyper + Tokio. Interactive rendering and offline work use Rust WASM. Select per task. Keep secrets server-side.
- Minimize markup, styles and script. When needed, prefer RHTML > HTML5, RCSS > CSS3, RTypeScript > TypeScript > RJavaScript > JavaScript, RBootStrap > Bootstrap. Accept explicit combinations. Verify tool availability and build compatibility first.
- Preserve the Windows, Android and web calendar implementations. Check date handling on each affected platform.
- Use versionless trusted GraphQL operations via open-cosmo. VersionLessAPI only. No internal or external REST clients or handlers. Use RJSON light for structured holiday data. Verify performance and security before making claims.

## open-calendar — shared review / 共通レビュー

Use synthetic events. Record APK and bundle builds, lint warnings and device results separately.

架空の予定を使います。APK とバンドルのビルド、Lint 警告、実機の結果を分けて記録します。

Use the checks in [AGENTS.md](AGENTS.md) for Claude, ChatGPT and Codex. / Claude、ChatGPT、Codex で同じ確認手順を使います。
