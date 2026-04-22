#!/usr/bin/env bash
set -euo pipefail
ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
cd "$ROOT/frontend"

# If the shell exports HOST (sometimes empty or odd on macOS), webpack-dev-server can fail with:
# "allowedHosts[0] should be a non-empty string". Starting clean avoids that.
unset HOST

# Configure webpack dev server for development
export HOST=localhost
export PORT=3000
export DANGEROUSLY_DISABLE_HOST_CHECK=true
export WDS_SOCKET_PORT=3000

exec npm start
