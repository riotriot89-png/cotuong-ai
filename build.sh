#!/bin/bash
set -e
mkdir -p public && cp index.html engine.js pika-worker.js public/ && for f in pikafish.js pikafish.wasm; do curl -fL --retry 2 https://github.com/brianhliou/pikafish-wasm/releases/latest/download/$f -o public/$f || exit 1; done && (curl -fL --retry 2 https://github.com/brianhliou/pikafish-wasm/releases/latest/download/pikafish.nnue.zst -o /tmp/pika.zst && python3 -m pip install --target /tmp/pika-deps zstandard && PYTHONPATH=/tmp/pika-deps python3 -c "import zstandard as z; z.ZstdDecompressor().copy_stream(open('/tmp/pika.zst','rb'),open('public/pikafish.nnue','wb'))")
