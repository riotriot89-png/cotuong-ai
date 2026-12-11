#!/bin/bash
set -euo pipefail
mkdir -p public native
cp index.html engine.js public/
curl -fsSL https://api.github.com/repos/official-pikafish/Pikafish/releases/latest -o /tmp/pika-release.json
python3 - <<'PY'
import json
a=json.load(open('/tmp/pika-release.json'))['assets']
print([(x['name'],x['browser_download_url']) for x in a])
PY
git clone --depth 1 https://github.com/official-pikafish/Pikafish.git /tmp/pikafish-src
make -C /tmp/pikafish-src/src -j2 build ARCH=x86-64-avx2
cp /tmp/pikafish-src/src/pikafish native/
curl -fsSL https://github.com/official-pikafish/Networks/releases/download/master-net/pikafish.nnue -o native/pikafish.nnue
cd native
(printf 'uci\nisready\n'; sleep 2; printf 'position startpos\ngo movetime 300\n'; sleep 3; printf 'quit\n') | ./pikafish | tee /tmp/pika-test
grep -q '^bestmove [a-i][0-9][a-i][0-9]' /tmp/pika-test
