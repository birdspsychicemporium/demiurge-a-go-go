#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")"
if ! command -v npm >/dev/null 2>&1; then echo 'Node.js/npm is required. Install Node.js 22.13+ first.' >&2; exit 1; fi
npm install
npm run android:prepare
printf '\nReady: open the android/ folder in Android Studio.\n'
