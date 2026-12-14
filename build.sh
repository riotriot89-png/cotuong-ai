#!/bin/bash
set -eu
mkdir -p public
cp index.html game.js rules.js admin.html night.webp hero.webp meditate.webp public/
cp -R fonts icons.webp ui.css public/
