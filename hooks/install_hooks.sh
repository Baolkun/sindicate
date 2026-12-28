#!/bin/sh
set -eu
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
GATE="$ROOT/hooks/quality_gate.py"
DRY=0
REPO="."
for arg in "$@"; do
  if [ "$arg" = "--dry-run" ]; then DRY=1; else REPO="$arg"; fi
done
TARGET="$(cd "$REPO" && pwd)/.git/hooks/pre-commit"
CONTENT="#!/bin/sh
python3 \"$GATE\" --cwd ."

echo "=== Git pre-commit hook ($TARGET) ==="
echo "$CONTENT"
echo ""
echo "=== Claude Code Stop hook (~/.claude/settings.json) ==="
echo "{\"hooks\":{\"Stop\":[{\"matcher\":\"\",\"hooks\":[{\"type\":\"command\",\"command\":\"python3 \\\"$GATE\\\" --claude-stop-hook\"}]}]}}"

if [ "$DRY" = "0" ]; then
  [ -d "$(dirname "$TARGET")" ] || { echo "No .git/hooks directory found"; exit 1; }
  [ -f "$TARGET" ] && [ ! -f "$TARGET.bak" ] && cp "$TARGET" "$TARGET.bak"
  printf '%s\n' "$CONTENT" > "$TARGET"
  chmod +x "$TARGET"
  echo "Installed Git pre-commit hook at $TARGET"
fi
