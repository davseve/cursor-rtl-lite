#!/usr/bin/env bash
set -euo pipefail

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
CURSOR_APP="${CURSOR_APP_ROOT:-/Applications/Cursor.app}/Contents/Resources/app"

node "$ROOT/dist/cli.mjs" activate "$CURSOR_APP"
exec open -a Cursor --args "$@"