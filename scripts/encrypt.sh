#!/usr/bin/env bash
# Usage: AVENT_KEY=... scripts/encrypt.sh  -> chiffre dist/NN en content/NN.enc
set -euo pipefail
: "${AVENT_KEY:?AVENT_KEY manquant}"
for d in dist/*/; do
  n=$(basename "$d")
  tar -C dist -cf - "$n" | openssl enc -aes-256-cbc -pbkdf2 -iter 200000 -salt -pass env:AVENT_KEY -out "content/$n.enc"
  echo "content/$n.enc"
done
