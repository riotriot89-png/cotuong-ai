import { test } from "node:test";
import assert from "node:assert/strict";
import { head } from "../src/head.js";
import { pen } from "../src/pixels.js";
import { wear } from "../shared/shop.js";

// Keep the tests independent of browser canvas packages. No clip is needed
// for an uncovered head and every mark should land on a whole pixel.
function portrait(model, hair, blink = false, back = false) {
  const grid = new Map();
  const c = {
    save() {},
    restore() {},
    fillRect(x, y, w, h) {
      assert.ok([x, y, w, h].every(Number.isInteger));
      for (let i = x; i < x + w; i++)
        for (let j = y; j < y + h; j++) grid.set(i + "," + j, this.fillStyle);
    },
  };
  head(c, pen(c), { model, hair }, back, "", blink, 0);
  return grid;
}
function features(grid) {
  return [
    [17, 16],
    [17, 17],
    [26, 16],
    [26, 17],
    [21, 21],
    [21, 22],
    [22, 21],
  ].map(([x, y]) => grid.get(x + "," + y));
}
test("Changing hair preserves the face and blink of each player model", () => {
  const female = features(portrait("f", 0)),
    male = features(portrait("m", 0));
  assert.notDeepEqual(female, male);
  for (const model of ["f", "m"]) {
    const normal = features(portrait(model, 0)),
      closed = features(portrait(model, 0, true));
    assert.notDeepEqual(normal, closed);
    for (const index of wear.hair.keys()) {
      assert.deepEqual(features(portrait(model, index)), normal);
      assert.deepEqual(features(portrait(model, index, true)), closed);
      assert.deepEqual(
        portrait(model, index, true, true),
        portrait(model, index, false, true),
      );
    }
  }
});
