# 開発方針 / Development policy

## 通信とデータ / Transport and data

内部 REST 禁止。open-cosmo とバージョンなしの GraphQL を使い、承認済み操作に限定する。外部 REST はサービス別アダプターに隔離する。公開範囲は非公開、プライバシーは ON を初期値とする。鍵、トークン、個人情報をコミットしない。

Use versionless GraphQL with trusted operations through open-cosmo. No internal REST. Isolate required third-party REST in provider adapters. Default to private visibility and privacy on. Keep keys, tokens and personal data out of Git.

## 検証とリリース / Verification and releases

不具合を再現し、原因、修正、確認方法を記録する。基盤修正は専用ブランチで行い、再ビルド、回帰試験、デバッグを実施する。既存機能と履歴を維持し、強制 Push を禁止する。

Reproduce defects and document causes, fixes and verification. Use dedicated branches for upstream fixes. Rebuild, run regression tests and debug. Preserve features and history. Never force push.

スキーマと Protobuf の配備前に `wgc subgraph check` を必須とする。廃止予定のフィールドは利用がなくなるまで維持する。品質ゲート失敗・未検証時は正式リリース禁止。

Require `wgc subgraph check` before schema or Protobuf deployment. Retain deprecated fields until telemetry shows zero usage. Block releases on failed or unverified gates.
