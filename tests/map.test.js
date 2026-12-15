import test from "node:test";
import assert from "node:assert/strict";
import {
  sites,
  beds,
  route,
  allowed,
  project,
  unproject,
  bedAt,
} from "../src/farm.js";
test("all plots and destinations are reachable without walking through obstacles", () => {
  const stops = [...Object.values(sites), ...beds.map(([x, y]) => [x, y - 80])];
  for (const [x, y] of stops)
    for (const [a, b] of stops) {
      if (a === x && b === y) continue;
      const steps = route(x, y, a, b);
      assert.deepEqual(steps[0], [a, b]);
      assert.ok(steps.every(([u, v]) => allowed(u, v)));
    }
});
test("tap projection and bed collision agree", () => {
  beds.forEach(([x, y], i) => {
    assert.equal(bedAt(...unproject(...project(x, y))), i);
    assert.equal(allowed(x, y), false);
  });
});
