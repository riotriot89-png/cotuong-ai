#!/bin/bash
set -eu
dest=dist
mkdir -p "$dest"
cp index.html app.css seals.js main.js swords.js camera.js vision.js phone.js phone.html "$dest/"
cp -R fonts visuals/hands "$dest/"
cp node_modules/three/build/three.{core,module}.min.js "$dest/"
cp node_modules/three/LICENSE "$dest/THREE-LICENSE.txt"
cp node_modules/qrcode-generator/dist/qrcode.mjs "$dest/"
