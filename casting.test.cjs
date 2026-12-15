const assert = require("node:assert/strict");
const match = require("./visuals/casting");
function sample(points) {
  const line = [];
  for (let i = 1; i < points.length; i++) {
    let [x, y] = points[i - 1],
      [u, v] = points[i];
    for (let j = 0; j < 20; j++)
      line.push({
        x: x + ((u - x) * j) / 20 + Math.sin(j),
        y: y + ((v - y) * j) / 20 + Math.cos(j),
      });
  }
  return line;
}
for (const [id, points] of [
  [
    0,
    [
      [0, 100],
      [120, 0],
    ],
  ],
  [
    1,
    Array.from({ length: 21 }, (_, i) => [
      50 * Math.cos((i * Math.PI) / 10),
      50 * Math.sin((i * Math.PI) / 10),
    ]),
  ],
  [
    2,
    [
      [50, 0],
      [0, 90],
      [100, 90],
      [50, 0],
    ],
  ],
  [
    3,
    [
      [0, 0],
      [100, 0],
      [0, 100],
      [100, 100],
    ],
  ],
  [
    -1,
    [
      [0, 0],
      [6, 8],
    ],
  ],
  [
    -1,
    [
      [0, 0],
      [80, 80],
      [0, 0],
    ],
  ],
]) {
  const stroke = sample(points);
  assert.equal(match(stroke, 35), id);
  assert.equal(match(stroke.reverse(), 35), id);
}
console.log("Gesture tests passed");
