#!/bin/bash
set -eo pipefail
cd "$(dirname "$0")"
if [ -d "Presque Data" ]; then cd "Presque Data"; fi
cd runtime
export PRESQUE_HOME="$HOME/Library/Application Support/SEMAFORMS/Presque-03"
export PATH="$PRESQUE_HOME/bin:/opt/homebrew/bin:/usr/local/bin:$HOME/.local/bin:$PATH"
export UV_PYTHON_INSTALL_DIR="$PRESQUE_HOME/python"
export PYTHONNOUSERSITE=1 HF_HUB_DISABLE_TELEMETRY=1
fallback(){
  echo "Live startup failed. Opening the offline recordings with reverb."
  /usr/bin/open ../Presque.html
  exit 1
}
trap fallback ERR
if [ "$(uname -m)" != arm64 ] || [ "$(uname -s)" != Darwin ]; then
 echo 'Live voices require Apple Silicon and native Terminal.'; fallback
fi
echo 'SEMAFORMS +   /   Presque    03    •    Keep this window open'
echo 'Voice selection, downloads and room settings are in the Presque element.'
mkdir -p "$PRESQUE_HOME/bin"
if /usr/bin/curl -fsS --max-time 1 http://127.0.0.1:8743/presque-version 2>/dev/null | /usr/bin/grep -qx 'presque-03'; then
 /usr/bin/open http://127.0.0.1:8743/
 exit 0
fi
if [ ! -x "$PRESQUE_HOME/studio/bin/python" ]; then
 echo "Preparing private runtime for this Mac. First launch needs internet."
 if command -v python3.12 >/dev/null; then python3.12 -m venv "$PRESQUE_HOME/studio"
 elif command -v python3.11 >/dev/null; then python3.11 -m venv "$PRESQUE_HOME/studio"
 else
   if ! command -v uv >/dev/null; then
     tmp="$(mktemp -d)"
     trap 'rm -f "$tmp/uv.whl" "$tmp/uv"; rmdir "$tmp" 2>/dev/null || true' EXIT
     /usr/bin/curl -fL --retry 3 'https://files.pythonhosted.org/packages/b7/0b/9487d83adf5b7fd1e20ced33f78adf84cb18239c3d7e91f224cedba46c08/uv-0.9.18-py3-none-macosx_11_0_arm64.whl' -o "$tmp/uv.whl"
     (cd "$tmp"; echo 'cf33f4146fd97e94cdebe6afc5122208eea8c55b65ca4127f5a5643c9717c8b8  uv.whl' | /usr/bin/shasum -a 256 -c -)
     /usr/bin/unzip -p "$tmp/uv.whl" '*/scripts/uv' > "$tmp/uv"
     /usr/bin/install -m 755 "$tmp/uv" "$PRESQUE_HOME/bin/uv"
   fi
   uv venv --seed --python 3.12 "$PRESQUE_HOME/studio"
 fi
fi
export PRESQUE_PY="$PRESQUE_HOME/studio/bin/python"
"$PRESQUE_PY" studio.py studio
