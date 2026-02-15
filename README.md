# API駆動開発 サンプル

OpenAPI仕様とPactによるコンシューマ駆動契約テストを組み合わせた、API駆動開発のデモプロジェクトです。

```bash
┌──────────────────────┐                        ┌──────────────────────┐
│  Consumer            │   HTTP Request (JSON)  │  Provider            │
│  (client.ts)         │ ────────────────────>   │  (server.ts)         │
│                      │                        │                      │
│  getUsers()          │   HTTP Response (JSON)  │  GET    /users       │
│  getUser()           │ <────────────────────   │  GET    /users/:id   │
│  createUser()        │                        │  POST   /users       │
│  updateUser()        │                        │  PUT    /users/:id   │
│  deleteUser()        │                        │  DELETE /users/:id   │
└──────────────────────┘                        └──────────────────────┘
         │                                               │
         │  consumer.test.ts                             │  provider.test.ts
         v                                               v
┌──────────────────────┐                        ┌──────────────────────┐
│  Pact Mock Server    │ ──── 契約ファイル ────> │  Pact Verifier       │
│  契約を生成           │    (pacts/*.json)      │  契約を検証           │
└──────────────────────┘                        └──────────────────────┘
```

## セットアップ

```bash
pnpm install
```

## コマンド一覧

| コマンド | 説明 |
|---|---|
| `pnpm test` | 全テスト実行 |
| `pnpm test:consumer` | コンシューマテスト（契約ファイル生成） |
| `pnpm test:provider` | プロバイダテスト（契約検証） |
| `pnpm demo:start` | デモ用サーバー起動（localhost:3001） |
| `pnpm demo:curl` | curlによるAPI動作確認 |

## アーキテクチャ

```bash
openapi.yaml                    … API設計書（契約の原本）
src/
  server.ts                     … プロバイダ（Express サーバー）
  client.ts                     … コンシューマ（型定義 + API呼び出し関数）
test/
  consumer.test.ts              … コンシューマテスト → pacts/*.json を生成
  provider.test.ts              … プロバイダテスト ← pacts/*.json を検証
pacts/
  UserClient-UserService.json   … 自動生成される契約ファイル
demo/
  demo-curl.sh                  … curl デモスクリプト
```

### コンシューマ駆動契約テストの流れ

1. **コンシューマテスト**がPactモックサーバーに対してclient関数を実行し、期待するリクエスト/レスポンスを契約ファイル（`pacts/UserClient-UserService.json`）として生成する
2. **プロバイダテスト**が契約ファイルを読み込み、実際のExpressサーバーに対して検証する
3. コンシューマとプロバイダの間に不整合があれば、プロバイダテストが失敗して**契約違反を検出**する

## API仕様

`openapi.yaml` で定義されたUser APIのCRUDエンドポイントです。

| メソッド | パス | 説明 | ステータス |
|---|---|---|---|
| GET | `/users` | ユーザー一覧取得 | 200 |
| POST | `/users` | ユーザー作成 | 201 / 400 |
| GET | `/users/:id` | ユーザー取得 | 200 / 404 |
| PUT | `/users/:id` | ユーザー更新 | 200 / 404 |
| DELETE | `/users/:id` | ユーザー削除 | 204 / 404 |

## 技術スタック

- TypeScript / Node.js
- Express（APIサーバー）
- [Pact](https://docs.pact.io/)（コンシューマ駆動契約テスト）
- Jest（テストランナー）
