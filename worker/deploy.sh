#!/usr/bin/env bash
# 1-step deployment helper for the zero-account GitHub issue relay Worker.
# Usage: ./deploy.sh
set -euo pipefail
cd "$(dirname "$0")"

echo "1/4 Checking Cloudflare login..."
if ! npx wrangler whoami >/dev/null 2>&1; then
  npx wrangler login
fi

echo "2/4 Generating Worker TypeScript bindings & checking types..."
npm install
npx wrangler types
npx tsc --noEmit

echo "3/4 Checking GITHUB_TOKEN secret..."
if ! npx wrangler secret list 2>/dev/null | grep -q '"GITHUB_TOKEN"'; then
  echo "Paste a fine-grained GitHub Personal Access Token scoped to LocalPaperAI (Issues: Read & Write):"
  npx wrangler secret put GITHUB_TOKEN
fi

echo "4/4 Deploying Cloudflare Worker..."
DEPLOY_OUT=$(npx wrangler deploy | tee /dev/stderr)
WORKER_URL=$(printf '%s\n' "$DEPLOY_OUT" | grep -Eo 'https://[a-zA-Z0-9._-]+\.workers\.dev' | head -n 1 || true)

if [ -n "$WORKER_URL" ]; then
  ENDPOINT="${WORKER_URL}/api/intake"
  python3 - "$ENDPOINT" <<'PY'
import json, pathlib, sys
p = pathlib.Path("../config.json")
cfg = json.loads(p.read_text())
cfg["intakeEndpoint"] = sys.argv[1]
p.write_text(json.dumps(cfg, indent=2) + "\n")
print(f"Updated ../config.json -> {sys.argv[1]}")
PY
  echo "Done! Commit and push ../config.json to activate live zero-account submissions on https://localpaperai.github.io/"
fi
