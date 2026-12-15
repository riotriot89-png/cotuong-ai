// Exercise the built Three.js scene without a GPU. Only the glow texture needs a canvas.
import assert from "node:assert/strict";
import { Scene } from "./dist/three.module.min.js";
import { swordCloud } from "./dist/swords.js";
globalThis.document = {
  createElement: () => ({
    getContext: () => ({
      createRadialGradient: () => ({ addColorStop() {} }),
      fillRect() {},
    }),
  }),
};

for (const [aspect, fps] of [
  [1.6, 60],
  [0.48, 24],
]) {
  const scene = new Scene();
  const cloud = swordCloud(scene);
  const mesh = scene.children.find((o) => o.isInstancedMesh);
  assert.equal(mesh.count, 1200);
  const data = mesh.instanceMatrix.array;
  const dt = 1 / fps;
  let t = 0;
  const fingers = [
    { x: -0.5, y: 0 },
    { x: 0.5, y: 0 },
  ];
  function frame(rate = 1) {
    t += dt * rate;
    cloud.step(t, dt, aspect, 0.2, 0.1, 0, 0, 25, fingers, rate);
    for (let i = 0; i < data.length; i++)
      if (!Number.isFinite(data[i])) assert.fail("Invalid transform at " + i);
  }
  function start(id, rate = 1) {
    const before = data.slice();
    cloud.cast(id);
    frame(rate);
    // World position in each 4x4 instance matrix must continue from the last pose.
    for (let j = 12; j < before.length; j += 16) {
      const distance = Math.hypot(
        data[j] - before[j],
        data[j + 1] - before[j + 1],
        data[j + 2] - before[j + 2],
      );
      assert(distance < dt * 6, "Jump on cast " + id);
    }
  }
  frame();
  for (const rate of [1, 0.5]) {
    for (let id = 0; id < 10; id++) {
      start(id, rate);
      let count = 1;
      while (cloud.assembling && count < fps * 8) {
        frame(rate);
        count++;
      }
      const guided = id === 3 || id === 9;
      const duration = (count / fps) * (guided ? 1 : rate) - 0.45;
      assert(
        duration > (guided ? 2.3 : 2.6) && duration < (guided ? 2.6 : 3.3),
        "Unexpected assembly time for " + id,
      );
      start(-1);
      for (let j = 0; j < fps * 1.9; j++) frame();
    }
  }
  for (let id = 0; id < 10; id++) {
    start(id);
    for (let j = 0; j < fps * 0.87; j++) frame();
  }
  start(-1);
}
console.log("Assembly timing and interrupted flight passed at 24 and 60 fps");
