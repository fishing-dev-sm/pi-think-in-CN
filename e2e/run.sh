#!/usr/bin/env bash
set -euo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
OUT="${1:-/tmp/pi-thinking-chinese-e2e}"
mkdir -p "$OUT"
cd "$OUT"

PI_SYSTEM_PROMPT_AUDIT_PATH="$OUT/payload.json" pi \
	--print \
	--mode json \
	--offline \
	--no-session \
	--no-mcp \
	--no-skills \
	--no-context-files \
	--no-prompt-templates \
	--provider kimi-coding \
	--model k3.1-pro-highspeed \
	--thinking high \
	-e "$ROOT/e2e/payload-audit.ts" \
	-p "只回复：完成" \
	> "$OUT/events.jsonl" \
	2> "$OUT/stderr.log"

node "$ROOT/e2e/audit-system-prompt.mjs" \
	"$OUT/payload.json" \
	"$OUT/system.txt" \
	| tee "$OUT/audit.json"

rg '"type":"thinking_end"|"type":"text_end"' "$OUT/events.jsonl" > "$OUT/reasoning.jsonl"
printf 'E2E artifacts: %s\n' "$OUT"
