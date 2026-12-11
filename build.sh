#!/bin/bash
set -euo pipefail
mkdir -p public
cp index.html engine.js pika-worker.js public/
base=https://github.com/brianhliou/pikafish-wasm/releases/latest/download
for f in pikafish.js pikafish.wasm; do curl -fLsS --retry 2 "$base/$f" -o "public/$f"; done
curl -fLsS --retry 2 https://github.com/official-pikafish/Networks/releases/download/master-net/pikafish.nnue -o public/pikafish.nnue
hash=$(sha256sum public/pikafish.nnue | cut -d' ' -f1)
echo "NNUE SHA256: $hash"
case "$hash" in 7d13d735*900e) ;; *) echo "NNUE differs from pinned upstream network"; exit 1;; esac
