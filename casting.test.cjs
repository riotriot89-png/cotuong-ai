const assert = require("node:assert/strict");
const { sealPose, sealTimer, handRoles, formationTimer } = require("./seals");
function hand(count, x = 0, side = 1) {
  const landmarks = Array.from({ length: 21 }, () => ({ x, y: 0 }));
  for (let i = 0; i < 4; i++) {
    for (let j = 0; j < 4; j++)
      landmarks[5 + i * 4 + j] = {
        x: x + side * (i - 1) * 2,
        y: j < 2 || i < count ? 10 + 3 * j : 12 - j,
      };
  }
  return landmarks;
}
const L = [{ categoryName: "Left", score: 0.96 }],
  R = [{ categoryName: "Right", score: 0.98 }];
// Crossed hands, reversed detector order, solo pointing and manual swap.
const pilot = hand(1, 80),
  caster = hand(2, 20);
assert.deepEqual(handRoles([], [], 100), [undefined, undefined]);
assert.deepEqual(handRoles([pilot], [L], 100), [pilot, undefined]);
assert.deepEqual(handRoles([caster], [R], 100), [undefined, caster]);
assert.deepEqual(handRoles([pilot, caster], [L, R], 100), [pilot, caster]);
assert.deepEqual(handRoles([caster, pilot], [R, L], 100), [pilot, caster]);
assert.deepEqual(handRoles([pilot], [L], 100, true), [undefined, pilot]);
assert.deepEqual(handRoles([caster, pilot], [R, L], 100, true), [
  caster,
  pilot,
]);
assert.deepEqual(handRoles([pilot, caster], [L, L], 100), [caster, pilot]);
assert.deepEqual(
  handRoles([pilot], [[{ categoryName: "Left", score: 0.55 }]], 100),
  [undefined, pilot],
);
assert.equal(sealPose([]), -1);
for (let side of [-1, 1]) {
  for (const [count, expected] of [
    [0, 4],
    [1, 3],
    [2, 0],
    [3, 5],
    [4, 1],
  ])
    assert.equal(sealPose([hand(count, 0, side)]), expected);
}
assert.equal(sealPose([hand(2), hand(2, 10, -1)]), 2);
assert.equal(sealPose([hand(4), hand(4, 80)]), -1);
assert.equal(sealPose([hand(0), hand(4, 10)]), -1);
const horns = hand(1),
  pinch = hand(4),
  thumb = hand(0);
const spread = hand(4);
horns.splice(17, 4, ...spread.slice(17));
pinch[4] = { ...pinch[8] };
thumb[4] = { x: -7, y: -10 };
for (const factor of [-1, 1]) {
  const pose = (h) =>
    sealPose([h.map(({ x, y }) => ({ x: x * factor * 3 + 20, y: y * 3 + 4 }))]);
  assert.equal(pose(horns), 6);
  assert.equal(pose(pinch), 7);
  assert.equal(pose(thumb), 8);
  assert.equal(pose(hand(0)), 4);
  assert.equal(pose(hand(3)), 5);
}
assert.equal(sealPose([hand(1), hand(1, 32)]), 9);
assert.equal(sealPose([hand(1), hand(4, 32)]), -1);
assert.equal(sealPose([hand(4), hand(4, 5)]), -1);
const idle = formationTimer();
assert.equal(idle.tick(10000), false);
idle.begin(9, "camera");
assert.equal(idle.tick(800), false);
idle.hold(9);
assert.equal(idle.tick(1000), false);
idle.hold(3);
assert.equal(idle.tick(300), true);
assert.equal(idle.tick(300), false);
idle.begin(6, "manual");
assert.equal(idle.tick(8000), false);
assert.equal(idle.tick(1100), true);
idle.begin(3, "drag");
idle.tick(1500);
idle.drag();
assert.equal(idle.tick(1000), false);
assert.equal(idle.tick(810), true);
// A brief gesture can expire while the last waves are still arriving.
for (const source of ["camera", "drag"]) {
  idle.begin(3, source);
  assert.equal(idle.tick(1900, true), false);
  assert.equal(idle.tick(800, true), false);
  assert.equal(idle.tick(16, false), true);
  assert.equal(idle.tick(16), false);
}
const fast = sealTimer();
assert.equal(fast(3, 0).cast, undefined);
assert.equal(fast(3, 85).cast, undefined);
assert.equal(fast(3, 170).cast, 3);
assert.equal(fast(3, 260).locked, true);
const step = sealTimer();
let shots = [];
function feed(pose, start, end) {
  for (let t = start; t <= end; t += 50) {
    const r = step(pose, t);
    if (r.cast !== undefined) shots.push(r.cast);
  }
}
feed(0, 0, 450);
feed(-1, 500, 800);
feed(0, 850, 1250);
assert.deepEqual(shots, []);
feed(0, 1300, 3500);
assert.deepEqual(shots, [0]);
feed(-1, 3550, 3850);
feed(0, 3900, 4900);
feed(3, 4950, 6200);
assert.deepEqual(shots, [0, 0, 3]);
console.log(
  "Ten seals and idle transitions, mirrored poses, interruptions and single cast lock passed",
);
