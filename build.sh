#!/bin/bash
set -eu
mkdir -p public
cp index.html game.js rules.js admin.html valley.webp frames.webp brush.svg art.css hero.webp meditate.webp public/
cp -R fonts icons.webp ui.css public/
