# open-calendar — Claude / ChatGPT / Codex / Gemini / DeepSeek

開発開始時、技術の指定がなく対話可能なら一度だけまとめて質問する。
「自動選択で進めますか。それともサーバー、描画、マークアップ、スタイル、スクリプト、UI 部品の技術を指定しますか？」
既に指定済み、質問不要、非対話、回答なしの場合は作業を止めず下記を適用する。

At project start, if no stack is specified and interaction is welcome, ask once which technologies to use. Offer automatic selection and the choices below. Respect existing choices. Continue automatically when unanswered, noninteractive or asked to avoid questions.

- Server and SSR use Hyper + Tokio. Interactive rendering and offline work use Rust WASM. Select per task. Keep secrets server-side.
- Minimize markup, styles and script. When needed, prefer RHTML > HTML5, RCSS > CSS3, RTypeScript > TypeScript > RJavaScript > JavaScript, RBootStrap > Bootstrap. Accept explicit combinations. Verify tool availability and build compatibility first.
- Preserve the Windows, Android and web calendar implementations. Check date handling on each affected platform.
- Use versionless trusted GraphQL operations via open-cosmo. VersionLessAPI only. No internal or external REST clients or handlers. Use RJSON light for structured holiday data. Verify performance and security before making claims.

## Working in open-calendar

Read [POLICY.md](POLICY.md) and the relevant section of [PORTING.md](PORTING.md). Treat historical handoff messages as context.

Check the three-month view across December and January. Compare all-day event dates in two time zones on Windows, Android and the web.

Use synthetic events. Record APK and bundle builds, lint warnings and device results separately.

12月と1月をまたぐ3か月表示を確認します。Windows、Android、Web でタイムゾーンを2種類に切り替え、終日予定の日付を比較します。

架空の予定を使います。APK とバンドルのビルド、Lint 警告、実機の結果を分けて記録します。

Keep API changes backward compatible and versionless. Do not introduce REST. Report checks run and checks skipped. Update README.md and README.japan.md together with identical commands and paths.

## Delivery / 反映手順

For each change, read and update both READMEs, PORTING.md, POLICY.md and AGENTS.md. Test, commit, push and verify the revision on the VPS. Keep VPS uploads separate from public releases.

変更ごとに日英 README、PORTING.md、POLICY.md、AGENTS.md を確認・更新します。テスト、コミット、push 後に VPS の反映先でコミットを照合します。VPS への転送と一般公開は区別します。

Verify the SHA-256 hashes after uploading build artifacts to the revision-specific VPS directory.

VPS のコミット別ディレクトリへ成果物を転送した後、SHA-256 を照合します。

Test synchronization with two isolated browser sessions and delete synthetic records. Never log sync codes.

同期は独立した2セッションで検証し、試験データは削除します。同期コードをログに記録しません。

## Resume checkpoint / 再開時の確認

2026-12-18: Sync release build, date tests in two time zones, Edge browser checks and public two-session sync passed; see both READMEs and PORTING.md for exact results. Android APK, bundle and lint remain unverified because Gradle is unavailable in WSL. Do not claim a fresh Android build until all three tasks run successfully.

2026-12-18: 同期 Release ビルド、2タイムゾーンの日付試験、Edge ブラウザー確認、公開同期の2セッション試験は合格しました。詳細は日英 README と PORTING.md を参照してください。WSL に Gradle がなく、Android APK・Bundle・Lint は未確認です。3項目を再実行して成功するまで新規 Android ビルド完了と扱わないでください。