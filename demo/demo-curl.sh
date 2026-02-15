#!/usr/bin/env bash
# ============================================================
#  API駆動開発デモ — curlコマンド集
#  前提: pnpm demo:start でサーバーが起動済み (localhost:3001)
# ============================================================

set -euo pipefail

BASE="http://localhost:3001"
SEP="━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
TMP=$(mktemp)
trap 'rm -f "$TMP"' EXIT

# curlを実行してJSONを整形表示し、ステータスコードを出力する
run_curl() {
  local HTTP_CODE
  HTTP_CODE=$(curl -s -o "$TMP" -w "%{http_code}" "$@")
  if [ -s "$TMP" ]; then
    jq . "$TMP" 2>/dev/null || cat "$TMP"
  fi
  echo "HTTP Status: $HTTP_CODE"
}

echo ""
echo "${SEP}"
echo "  1. GET /users — ユーザー一覧取得 (200)"
echo "${SEP}"
run_curl "${BASE}/users"

echo ""
echo "${SEP}"
echo "  2. POST /users — ユーザー作成 (201)"
echo "${SEP}"
run_curl -X POST "${BASE}/users" \
  -H "Content-Type: application/json" \
  -d '{"name":"Bob","email":"bob@example.com"}'

echo ""
echo "${SEP}"
echo "  3. GET /users/1 — 特定ユーザー取得 (200)"
echo "${SEP}"
run_curl "${BASE}/users/1"

echo ""
echo "${SEP}"
echo "  4. PUT /users/1 — ユーザー更新 (200)"
echo "${SEP}"
run_curl -X PUT "${BASE}/users/1" \
  -H "Content-Type: application/json" \
  -d '{"name":"Alice Updated"}'

echo ""
echo "${SEP}"
echo "  5. DELETE /users/2 — ユーザー削除 (204)"
echo "${SEP}"
run_curl -X DELETE "${BASE}/users/2"

echo ""
echo "${SEP}"
echo "  6. GET /users/999 — 存在しないユーザー (404)"
echo "${SEP}"
run_curl "${BASE}/users/999"

echo ""
echo "${SEP}"
echo "  7. POST /users — バリデーションエラー (400)"
echo "${SEP}"
run_curl -X POST "${BASE}/users" \
  -H "Content-Type: application/json" \
  -d '{"name":""}'

echo ""
echo "${SEP}"
echo "  デモ完了"
echo "${SEP}"
