#!/bin/sh
set -eu

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
MCP_PATH="$ROOT/sindicate_mcp.py"
if [ ! -f "$MCP_PATH" ] && [ -f "/Applications/Sindicate.app/Contents/Resources/sindicate_mcp.py" ]; then
  MCP_PATH="/Applications/Sindicate.app/Contents/Resources/sindicate_mcp.py"
fi
if [ ! -f "$MCP_PATH" ] && [ -f "$HOME/Applications/Sindicate.app/Contents/Resources/sindicate_mcp.py" ]; then
  MCP_PATH="$HOME/Applications/Sindicate.app/Contents/Resources/sindicate_mcp.py"
fi

PYTHON_BIN="$(command -v python3 || command -v python || echo python3)"
APPLY_CODEX=0
APPLY_AGY=0
for arg in "$@"; do
  case "$arg" in
    --apply-codex) APPLY_CODEX=1 ;;
    --apply-antigravity) APPLY_AGY=1 ;;
  esac
done

CODEX_BLOCK="[mcp_servers.sindicate]
command = \"$PYTHON_BIN\"
args = [\"$MCP_PATH\"]"

printf '=== OpenAI Codex (~/.codex/config.toml) ===\n%s\n\n' "$CODEX_BLOCK"
printf '=== Google Antigravity / Claude Code MCP JSON ===\n'
printf '{\n  "mcpServers": {\n    "sindicate": {\n      "command": "%s",\n      "args": ["%s"]\n    }\n  }\n}\n' "$PYTHON_BIN" "$MCP_PATH"

if [ "$APPLY_CODEX" = "1" ]; then
  CODEX_DIR="${CODEX_HOME:-$HOME/.codex}"
  mkdir -p "$CODEX_DIR"
  CODEX_CFG="$CODEX_DIR/config.toml"
  if [ -f "$CODEX_CFG" ] && grep -q '^\[mcp_servers\.sindicate\]' "$CODEX_CFG"; then
    printf '\nSindicate MCP entry already exists in %s\n' "$CODEX_CFG"
  else
    printf '\n%s\n' "$CODEX_BLOCK" >> "$CODEX_CFG"
    printf '\nUpdated %s\n' "$CODEX_CFG"
  fi
fi

if [ "$APPLY_AGY" = "1" ]; then
  AGY_DIR="${ANTIGRAVITY_HOME:-$HOME/.gemini/antigravity}"
  mkdir -p "$AGY_DIR"
  AGY_CFG="$AGY_DIR/mcp_config.json"
  "$PYTHON_BIN" - "$AGY_CFG" "$PYTHON_BIN" "$MCP_PATH" <<'PY'
import json, os, sys
cfg_path, py_bin, mcp_path = sys.argv[1:4]
data = {}
if os.path.isfile(cfg_path):
    try:
        with open(cfg_path, "r", encoding="utf-8") as f:
            loaded = json.load(f)
    except (OSError, ValueError) as e:
        sys.exit(f"{cfg_path} could not be read ({e}). Nothing was changed. Add the block above by hand.")
    data = loaded
servers = data.setdefault("mcpServers", {}) if isinstance(data, dict) else None
if not isinstance(servers, dict):
    sys.exit(f"{cfg_path} has an unexpected format. Nothing was changed. Add the block above by hand.")
servers["sindicate"] = {"command": py_bin, "args": [mcp_path]}
text = json.dumps(data, indent=2, ensure_ascii=False) + "\n"
with open(cfg_path, "w", encoding="utf-8") as f:
    f.write(text)
print(f"\nUpdated {cfg_path}")
PY
fi
