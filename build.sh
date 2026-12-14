#!/bin/bash
set -eu
mkdir -p public
cp index.html game.js rules.js dusk.webp hero.webp meditate.webp public/
cp -R fonts icons.webp ui.css public/
