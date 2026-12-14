#!/bin/bash
set -eu
mkdir -p public
cp index.html game.js rules.js admin.html autumn.webp frames.webp brush.svg art.css hero.webp meditate.webp public/
cp -R fonts icons.webp ui.css public/
cp -R visuals public/
