#!/bin/bash
set -e
cd "$(dirname "$0")"
export PYTHONNOUSERSITE=1 HF_HUB_DISABLE_TELEMETRY=1
unset HF_HUB_OFFLINE
case "$1" in pocket) deps=requirements.txt;; voxtral) deps=requirements-voxtral.txt;; *) exit 2 ;; esac
envdir="${PRESQUE_HOME:-$PWD}/.env-$1"
py="$envdir/bin/python"
rm -f "$envdir/ready"
echo "Preparing $1"
if [ ! -x "$py" ]; then
 if [ -x "$PRESQUE_HOME/bin/uv" ]; then uv venv --seed --python "$PRESQUE_PY" "$envdir"
 elif [ -n "$PRESQUE_PY" ]; then "$PRESQUE_PY" -m venv "$envdir"
 elif command -v uv >/dev/null; then uv venv --seed --python 3.12 "$envdir"
 else python3 -m venv "$envdir"; fi
fi
"$py" -m pip install --upgrade pip
"$py" -m pip install --upgrade -r "$deps"
"$py" casting.py "$1" setup
touch "$envdir/ready"
